<script setup lang="ts" generic="Row extends object = Record<string, unknown>">
import type { ResolvedTableColumn, TableEmits, TableProps } from './types'
import { Triangle } from '@lucide/vue'
import { useResizeObserver } from '@vueuse/core'

import { computed, isVNode, nextTick, onMounted, reactive, shallowRef, useSlots, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import Checkbox from '../checkbox/Checkbox.vue'
import Empty from '../empty/Empty.vue'
import Popover from '../popover/Popover.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import { useTableColumnMotion } from './composables/useTableColumnMotion'
import { useTableExpandMotion } from './composables/useTableExpandMotion'
import { useTableOverflow } from './composables/useTableOverflow'
import { useTableResize } from './composables/useTableResize'
import { useTableSelection } from './composables/useTableSelection'
import { alignClass, cellContentClass, columnStyle, stickyStyle, tableSizeClasses, tableStyle } from './styles/table'
import { cellAttributes, sumColumn } from './utils/cells'
import { cellDisplayValue, cellValue, columnSortKey } from './utils/columns'

const props = withDefaults(defineProps<TableProps<Row>>(), {
  rowKey: 'id',
  stripe: true,
  selectOnIndeterminate: true,
  allowDragLastColumn: true,
  expandedRowKeys: () => [],
  loading: false,
  showHeaderWhenEmpty: false,
  showOverflowTooltip: undefined,
  scrollbarAlwaysOn: false,
  sort: undefined,
})
const emit = defineEmits<TableEmits<Row>>()

const ns = useNamespace('table')
const componentSize = useComponentSize(() => props.size)

const locale = useLocale()

const slots = useSlots()
const resize = useTableResize(props, (width, previous, column, event) => emit('headerDragend', width, previous, column, event))
const computedColumns = resize.columns
const resolvedTableStyle = computed(() => tableStyle(computedColumns.value))

const retainedRows = shallowRef<Row[]>([])
watch(
  [
    () => props.data,
    () => props.loading,
  ],
  ([rows, loading]) => {
    if (rows.length > 0 || !loading)
      retainedRows.value = rows
  },
  { immediate: true },
)
const displayRows = computed(() => (props.loading && props.data.length === 0
  ? retainedRows.value
  : props.data))
const hasRows = computed(() => displayRows.value.length > 0)

const cellOptions = computed(() => {
  if (!props.cellClassName && !props.cellStyle && !props.spanMethod)
    return
  return displayRows.value.map((row, rowIndex) => computedColumns.value.map((column, columnIndex) =>
    cellAttributes(props, { row, rowIndex, column, columnIndex })))
})
const summary = computed(() => {
  if (!props.showSummary)
    return
  const columns = computedColumns.value
  const data = displayRows.value
  return props.summaryMethod?.({ columns, data })
    ?? columns.map((column, index) => index === 0
      ? props.sumText ?? locale.value.table.sum
      : sumColumn(data, column))
})

function handleCellClick(event: MouseEvent, row: Row, column: ResolvedTableColumn<Row>) {
  // 内置复选框的标签和关联输入会分别派发点击，只处理选择事件。
  if (column.kind === 'selection' && !slots[column.key] && event.target instanceof Element && event.target.closest('label'))
    return
  const cell = event.currentTarget as HTMLTableCellElement
  if (event.type === 'dblclick') {
    emit('cellDblclick', row, column, cell, event)
    emit('rowDblclick', row, column, event)
  }
  else {
    emit('cellClick', row, column, cell, event)
    emit('rowClick', row, column, event)
  }
}

const scrollbarRef = useTemplateRef<InstanceType<typeof Scrollbar>>('scrollbar')
const tableRef = useTemplateRef<HTMLTableElement>('table')
useTableColumnMotion(tableRef, () => computedColumns.value.map(column => column.key))
const expandMotion = useTableExpandMotion()
const horizontalScrolled = shallowRef(false)
const horizontalCanScrollRight = shallowRef(false)

const tooltipContent = useTemplateRef<HTMLElement>('tooltipContent')
const { anchor: overflowCell, text: overflowText, options: tooltipOptions, settings: tooltips, close: closeTooltip }
  = useTableOverflow(props, computedColumns, tableRef, tooltipContent)

// 弹性列的实际宽度包含容器分配的剩余空间，调宽手柄应读出拖动前的真实值。
const flexibleWidths = reactive<number[]>([])
function measureFlexibleWidths() {
  const cells = tableRef.value?.tHead?.rows?.[0]?.cells
  if (!cells)
    return
  computedColumns.value.forEach((column, index) => {
    if (!column.fixedWidth && resize.canResize(column, index))
      flexibleWidths[index] = cells[index]?.offsetWidth || column.basisWidth
  })
}
watch([
  computedColumns,
  () => props.border,
  () => props.allowDragLastColumn,
], measureFlexibleWidths, { flush: 'post' })

function updateScrollLayout() {
  measureFlexibleWidths()
  scrollbarRef.value?.update()
  const wrap = scrollbarRef.value?.wrapRef
  if (!wrap) {
    horizontalScrolled.value = false
    horizontalCanScrollRight.value = false
    return
  }
  const range = Math.max(wrap.scrollWidth - wrap.clientWidth, 0)
  horizontalScrolled.value = wrap.scrollLeft > 1
  horizontalCanScrollRight.value = wrap.scrollLeft < range - 1
}

function handleTableScroll(payload: { scrollTop: number, scrollLeft: number }) {
  closeTooltip()
  const wrap = scrollbarRef.value?.wrapRef
  if (!wrap)
    return
  const range = Math.max(wrap.scrollWidth - wrap.clientWidth, 0)
  horizontalScrolled.value = payload.scrollLeft > 1
  horizontalCanScrollRight.value = payload.scrollLeft < range - 1
}

onMounted(async () => {
  await nextTick()
  updateScrollLayout()
})
useResizeObserver(() => [scrollbarRef.value?.wrapRef, tableRef.value].filter(Boolean), updateScrollLayout)
watch([
  () => displayRows.value.length,
  () => props.columns,
], async () => {
  await nextTick()
  updateScrollLayout()
})

const cellLayoutClasses = computed(() => computedColumns.value.map((column, index, columns) => [
  column.paddingClass ?? (componentSize.value === 'large'
    ? 'px-4'
    : 'px-3'),
  alignClass(column),
  index === 0
    ? 'rounded-l-z pl-3.5'
    : undefined,
  index === columns.length - 1
    ? 'rounded-r-z pr-3.5'
    : undefined,
]))
const bodyTextClass = computed(() => (componentSize.value === 'small'
  ? 'text-z-sm'
  : componentSize.value === 'large'
    ? 'text-z-lg'
    : 'text-z'))
const bodyCellFrameClass = computed(() =>
  componentSize.value === 'small'
    ? 'border-y-2 border-transparent bg-clip-padding'
    : 'border-y-[3px] border-transparent bg-clip-padding',
)
const firstRowTopGapClass = computed(() => (componentSize.value === 'small'
  ? 'border-t-4'
  : 'border-t-[6px]'))

function getRowKey(row: Row, index: number) {
  if (typeof props.rowKey === 'function')
    return props.rowKey(row, index)
  const value = cellValue(row, props.rowKey)
  return typeof value === 'string' || typeof value === 'number'
    ? value
    : index
}

const { isRowSelected, isRowDisabled, changeRow, allSelected, allDisabled, indeterminate, methods } = useTableSelection(
  props,
  getRowKey,
  (keys, rows) => {
    emit('update:selectedRowKeys', keys)
    emit('selectionChange', rows)
  },
  (rows, row) => {
    if (row)
      emit('select', rows, row)
    else emit('selectAll', rows)
  },
)
defineExpose(methods)

function isRowExpanded(row: Row, index: number) {
  return props.expandedRowKeys.includes(getRowKey(row, index))
}

function rowBackgroundClass(row: Row, index: number) {
  if (isRowSelected(row, index))
    return 'bg-(--z-table-row-selected-bg)'
  if (props.stripe && index % 2 === 1)
    return 'bg-(--z-table-row-stripe-bg)'
  return 'bg-(--z-table-row-bg)'
}

function rowClass(row: Row, index: number) {
  const selected = isRowSelected(row, index)
  return [
    ns.e('row'),
    ns.is('selected', selected),
    'h-(--table-row-height)',
    typeof props.rowClassName === 'function'
      ? props.rowClassName({ row, rowIndex: index })
      : props.rowClassName,
    selected
      ? 'hover:[&>td]:bg-(--z-table-row-selected-hover-bg)'
      : 'hover:[&>td]:bg-(--z-table-row-hover-bg)',
  ]
}

function stickyClass(column: ResolvedTableColumn<Row>, header = false) {
  if (!column.sticky)
    return undefined
  const showShadow = column.sticky === 'left'
    ? horizontalScrolled.value
    : horizontalCanScrollRight.value
  return [
    'sticky',
    header ? 'z-40' : 'z-20',
    showShadow
      ? column.sticky === 'left'
        ? 'shadow-[8px_0_14px_-14px_var(--z-color-shadow)]'
        : 'shadow-[-8px_0_14px_-14px_var(--z-color-shadow)]'
      : undefined,
  ]
}

function columnSortDirection(column: ResolvedTableColumn<Row>) {
  return props.sort?.key === columnSortKey(column)
    ? props.sort.direction
    : undefined
}

function toggleColumnSort(column: ResolvedTableColumn<Row>) {
  const key = columnSortKey(column)
  const direction = columnSortDirection(column)
  if (!direction)
    emit('sortChange', { key, direction: 'asc' })
  else if (direction === 'asc')
    emit('sortChange', { key, direction: 'desc' })
  else emit('sortChange', undefined)
}

function columnAriaSort(column: ResolvedTableColumn<Row>) {
  const direction = columnSortDirection(column)
  if (direction === 'asc')
    return 'ascending'
  if (direction === 'desc')
    return 'descending'
  return column.sortable ? 'none' : undefined
}

function sortButtonLabel(column: ResolvedTableColumn<Row>) {
  const direction = columnSortDirection(column)
  if (!direction)
    return locale.value.table.ascending(column.label || column.key)
  if (direction === 'asc')
    return locale.value.table.descending(column.label || column.key)
  return locale.value.table.clearSort(column.label || column.key)
}
</script>

<template>
  <div
    class="@container/table isolate flex h-full min-h-0 w-full max-w-full flex-col overflow-hidden"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('bordered', border), ns.is('striped', stripe),
      ns.is('loading', loading), ns.is('empty', !hasRows && !loading), tableSizeClasses[componentSize],
    ]"
    :aria-busy="loading || undefined"
  >
    <div class="relative flex min-h-0 max-w-full flex-1 overflow-hidden" :class="loading && !hasRows ? 'min-h-36' : undefined">
      <Scrollbar
        v-if="hasRows || showHeaderWhenEmpty"
        ref="scrollbar"
        class="min-h-0 flex-1 [--z-scrollbar-track-inset-block-start:calc(var(--table-header-height)+0.25rem)]"
        :always="scrollbarAlwaysOn"
        :inert="loading || undefined"
        height="auto"
        horizontal
        @scroll="handleTableScroll"
      >
        <!-- 首末列使用对称留白，并容纳覆盖式滚动条，显隐时不跳动 -->
        <table ref="table" class="table-fixed border-separate border-spacing-0 text-left" :class="ns.e('table')" :style="resolvedTableStyle">
          <colgroup>
            <col v-for="column in computedColumns" :key="column.key" :style="columnStyle(column, computedColumns)">
          </colgroup>
          <thead class="sticky top-0 z-30 rounded-z bg-(--z-table-header-bg) shadow-[0_10px_16px_-18px_var(--z-color-shadow)]" :class="ns.e('header')">
            <tr class="h-(--table-header-height) font-bold text-z-text-secondary" :class="{ small: 'text-z-xs', default: 'text-z-sm', large: 'text-z' }[componentSize]">
              <th
                v-for="(column, columnIndex) in computedColumns"
                :key="column.key"
                class="whitespace-nowrap"
                :class="[
                  ns.e('header-cell'),
                  ns.is('sortable', !!column.sortable),
                  ns.is('sorted', !!columnSortDirection(column)),
                  border && 'border-e border-b border-z-split',
                  !column.sticky && resize.canResize(column, columnIndex) && 'relative',
                  cellLayoutClasses[columnIndex],
                  column.sticky && 'bg-(--z-table-header-bg)',
                  stickyClass(column, true),
                ]"
                :style="stickyStyle(column)"
                scope="col"
                :aria-sort="columnAriaSort(column)"
              >
                <div :class="cellContentClass(column)" :data-column-motion="column.sticky ? undefined : column.key">
                  <button
                    v-if="column.sortable"
                    type="button"
                    :class="ns.e('sort')"
                    class="inline-flex max-w-full touch-manipulation items-center gap-1 border-0 bg-transparent p-0 text-inherit outline-none transition-colors duration-z-fast ease-z-standard hover:text-z-text focus-visible:text-z-primary-text"
                    :aria-label="sortButtonLabel(column)"
                    @click="toggleColumnSort(column)"
                  >
                    <span class="truncate">
                      <slot :name="`header-${column.key}`" :column="column">{{ column.label }}</slot>
                    </span>
                    <span class="inline-flex shrink-0 flex-col gap-px" aria-hidden="true">
                      <Triangle
                        class="size-1.25 fill-current"
                        :class="[
                          columnSortDirection(column) === 'asc' ? 'text-z-primary-text' : 'text-z-text-tertiary',
                          columnSortDirection(column) === 'desc' ? 'opacity-30' : undefined,
                        ]"
                        :stroke-width="0"
                      />
                      <Triangle
                        class="size-1.25 rotate-180 fill-current"
                        :class="[
                          columnSortDirection(column) === 'desc' ? 'text-z-primary-text' : 'text-z-text-tertiary',
                          columnSortDirection(column) === 'asc' ? 'opacity-30' : undefined,
                        ]"
                        :stroke-width="0"
                      />
                    </span>
                  </button>
                  <slot v-else :name="`header-${column.key}`" :column="column">
                    <Checkbox
                      v-if="column.kind === 'selection'"
                      :model-value="allSelected"
                      :indeterminate="indeterminate"
                      :disabled="allDisabled"
                      :aria-label="column.label ?? locale.table.selectAll"
                      :validate-event="false"
                      @update:model-value="methods.toggleAllSelection"
                    />
                    <template v-else>
                      {{ column.label }}
                    </template>
                  </slot>
                </div>
                <!-- 可聚焦的纵向分隔符，支持指针拖动和左右方向键。 -->
                <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -->
                <span
                  v-if="resize.canResize(column, columnIndex)"
                  :class="ns.e('resize-handle')"
                  role="separator"
                  aria-orientation="vertical"
                  :aria-label="locale.table.resize(column.label ?? column.key)"
                  :aria-valuenow="column.fixedWidth ? column.basisWidth : flexibleWidths[columnIndex] ?? column.basisWidth"
                  :aria-valuemin="column.minWidth ?? 30"
                  tabindex="0"
                  class="absolute inset-y-0 inset-e-0 z-1 w-1.5 cursor-col-resize touch-none select-none hover:bg-z-primary focus-visible:bg-z-primary focus-visible:outline-none"
                  @pointerdown="resize.start($event, column)"
                  @pointermove="resize.move"
                  @pointerup="resize.finish"
                  @lostpointercapture="resize.cancel"
                  @keydown="resize.keydown($event, column)"
                />
              </th>
            </tr>
          </thead>
          <tbody :class="ns.e('body')">
            <template v-for="(row, index) in displayRows" :key="getRowKey(row, index)">
              <tr :class="rowClass(row, index)" :aria-selected="isRowSelected(row, index) || undefined">
                <template v-for="(column, columnIndex) in computedColumns" :key="column.key">
                  <td
                    v-if="cellOptions?.[index]?.[columnIndex]?.rowspan !== 0 && cellOptions?.[index]?.[columnIndex]?.colspan !== 0"
                    v-bind="cellOptions?.[index]?.[columnIndex]"
                    class="min-w-0 transition-[background-color] duration-z-fast ease-z-standard"
                    :class="[
                      ns.e('cell'),
                      cellLayoutClasses[columnIndex],
                      border && 'border-e border-e-z-split shadow-[inset_0_-1px_var(--z-color-split)]',
                      bodyTextClass,
                      bodyCellFrameClass,
                      column.contentClass,
                      index === 0 ? firstRowTopGapClass : undefined,
                      stickyClass(column),
                      rowBackgroundClass(row, index),
                    ]"
                    :style="stickyStyle(column)"
                    @click="handleCellClick($event, row, column)"
                    @dblclick="handleCellClick($event, row, column)"
                  >
                    <div class="grid min-h-[calc(var(--table-row-height)-var(--table-row-gap))] content-center" :data-column-motion="column.sticky ? undefined : column.key">
                      <div
                        :class="[ns.e('cell-content'), cellContentClass(column), { truncate: tooltips[columnIndex] && !slots[column.key] }]"
                        :data-overflow-tooltip="tooltips[columnIndex] ? columnIndex : undefined"
                      >
                        <slot
                          :name="column.key"
                          :row="row"
                          :value="cellValue(row, column.key)"
                          :display-value="cellDisplayValue(column, row)"
                          :index="index"
                        >
                          <Checkbox
                            v-if="column.kind === 'selection'"
                            :model-value="isRowSelected(row, index)"
                            :disabled="isRowDisabled(row, index)"
                            :aria-label="column.formatter ? String(cellDisplayValue(column, row)) : locale.table.selectRow(index + 1)"
                            :validate-event="false"
                            @update:model-value="changeRow(row, index, $event, true)"
                          />
                          <template v-else-if="column.type === 'index'">
                            {{ index + 1 }}
                          </template>
                          <template v-else>
                            {{ cellDisplayValue(column, row) }}
                          </template>
                        </slot>
                      </div>
                    </div>
                  </td>
                </template>
              </tr>
              <Transition :css="false" @enter="expandMotion.enter" @leave="expandMotion.leave">
                <tr v-if="isRowExpanded(row, index)" :class="ns.e('expanded-row')">
                  <td :colspan="computedColumns.length" class="p-0">
                    <div data-expanded-content :class="ns.e('expanded-content')">
                      <div class="rounded-z border-y-transparent bg-z-fill-quaternary bg-clip-padding" :class="bodyCellFrameClass">
                        <slot name="expanded" :row="row" :index="index" />
                      </div>
                    </div>
                  </td>
                </tr>
              </Transition>
            </template>
          </tbody>
          <tfoot v-if="summary" class="sticky bottom-0 z-20" :class="ns.e('footer')">
            <tr class="h-(--table-row-height) font-bold">
              <td
                v-for="(column, index) in computedColumns"
                :key="column.key"
                class="bg-(--z-table-header-bg)"
                :class="[ns.e('footer-cell'), cellLayoutClasses[index], bodyTextClass, column.contentClass, stickyClass(column), border && 'border-e border-z-split']"
                :style="stickyStyle(column)"
              >
                <component :is="summary[index]" v-if="isVNode(summary[index])" />
                <template v-else>
                  {{ summary[index] }}
                </template>
              </td>
            </tr>
          </tfoot>
        </table>
      </Scrollbar>
      <Popover
        v-if="overflowCell"
        :model-value="true"
        :reference-element="overflowCell"
        v-bind="tooltipOptions"
        role="tooltip"
        class="absolute"
        @update:model-value="!$event && closeTooltip()"
      >
        <template #reference />
        <div ref="tooltipContent" class="max-h-[min(20rem,60dvh)] max-w-[min(24rem,calc(100vw-2rem))] overflow-auto px-3 py-2 text-z-sm whitespace-pre-wrap wrap-anywhere" :class="ns.e('tooltip')">
          {{ overflowText }}
        </div>
      </Popover>
      <div
        v-if="!hasRows"
        class="grid min-h-0 flex-1 place-items-center overflow-hidden px-4"
        :class="[ns.e('empty'), showHeaderWhenEmpty ? 'absolute inset-x-0 top-(--table-header-height) bottom-0' : undefined]"
      >
        <slot v-if="!loading" name="empty">
          <Empty :title="emptyText ?? locale.common.empty" surface="none" class="w-full max-w-80" />
        </slot>
      </div>
      <!-- 加载反馈属于表格自身，独立使用和服务端渲染都不依赖宿主注册指令。 -->
      <div
        v-if="loading"
        class="absolute inset-x-0 bottom-0 z-50 grid place-items-center rounded-[inherit] bg-z-bg-container/82 backdrop-blur-xs"
        :class="[ns.e('loading'), !hasRows && showHeaderWhenEmpty ? 'top-(--table-header-height)' : 'top-0']"
        role="status"
        aria-live="polite"
      >
        <span class="inline-flex min-h-10 items-center gap-2.5 px-3 py-2 text-xs leading-none font-heavy text-z-text-secondary">
          <span
            class="size-4 shrink-0 rounded-full bg-[radial-gradient(circle_at_center,var(--z-color-bg-container)_0_44%,transparent_46%),conic-gradient(from_0deg,var(--z-color-primary)_0deg_105deg,var(--z-color-primary-hover)_105deg_200deg,var(--z-color-fill-tertiary)_200deg_360deg)] motion-safe:animate-spin"
            aria-hidden="true"
          />
          <span>{{ locale.common.loading }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
