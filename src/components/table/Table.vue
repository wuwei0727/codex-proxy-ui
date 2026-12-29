<script setup lang="ts" generic="Row extends object = Record<string, unknown>">
import type { ResolvedTableColumn, TableColumn, TableEmits, TableProps } from './types'
import { Triangle } from '@lucide/vue'
import { computed, isVNode, shallowRef, useSlots, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import Checkbox from '../checkbox/Checkbox.vue'
import Empty from '../empty/Empty.vue'
import Popover from '../popover/Popover.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import TableResizeHandle from './components/TableResizeHandle.vue'
import { useTableExpandMotion } from './composables/useTableExpandMotion'
import { useTableLayout } from './composables/useTableLayout'
import { useTableOverflow } from './composables/useTableOverflow'
import { useTableResize } from './composables/useTableResize'
import { useTableSelection } from './composables/useTableSelection'
import { alignClass, cellContentClass, columnStyle, stickyStyle, tableStyle } from './styles/table'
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
const resizeGuide = useTemplateRef<HTMLElement>('resizeGuide')
const scrollbarRef = useTemplateRef<InstanceType<typeof Scrollbar>>('scrollbar')
const tableRef = useTemplateRef<HTMLTableElement>('table')
const resize = useTableResize(props, resizeGuide, tableRef, handleResize)
const { editing, headerHandles } = resize
const { canScrollRight, stickyClass, resizeHandleWidth, resetColumnWidth, updateScroll, afterResize }
  = useTableLayout(props, tableRef, scrollbarRef, resize)
const computedColumns = resize.columns
const resolvedTableStyle = computed(() => tableStyle(computedColumns.value))

function handleResize(width: number, previous: number, column: TableColumn<Row>, event: PointerEvent | KeyboardEvent) {
  afterResize(column.key, event)
  emit('headerDragend', width, previous, column, event)
}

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
  if (!props.showSummary || !hasRows.value)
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

const expandMotion = useTableExpandMotion()
const tooltipContent = useTemplateRef<HTMLElement>('tooltipContent')
const { anchor: overflowCell, text: overflowText, options: tooltipOptions, settings: tooltips, close: closeTooltip }
  = useTableOverflow(props, computedColumns, tableRef, tooltipContent)

function handleTableScroll() {
  closeTooltip()
  updateScroll()
}

const cellLayoutClasses = computed(() => computedColumns.value.map((column, index, columns) => [
  column.paddingClass ?? (componentSize.value === 'large'
    ? 'px-4'
    : 'px-3'),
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

function getRowKey(row: Row, index: number) {
  if (typeof props.rowKey === 'function')
    return props.rowKey(row, index)
  const value = cellValue(row, props.rowKey)
  return typeof value === 'string' || typeof value === 'number'
    ? value
    : index
}

const rowKeys = computed(() => displayRows.value.map(getRowKey))
const expandedKeys = computed(() => new Set(props.expandedRowKeys))
// 每行的过渡只订阅自己的展开状态，切换其他行时不重复渲染已打开的详情。
const rowExpanded = computed(() => rowKeys.value.map(key => computed(() => expandedKeys.value.has(key))))
const { selectedKeys, isRowDisabled, changeRow, allSelected, allDisabled, indeterminate, methods } = useTableSelection(
  props,
  displayRows,
  rowKeys,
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

function rowClass(row: Row, index: number) {
  const selected = selectedKeys.value.has(rowKeys.value[index]!)
  return [
    ns.e('row'),
    ns.is('selected', selected),
    props.stripe && index % 2 === 1 && ns.em('row', 'striped'),
    typeof props.rowClassName === 'function'
      ? props.rowClassName({ row, rowIndex: index })
      : props.rowClassName,
  ]
}

const sortRanks = computed(() => {
  if (!props.sortState)
    return
  return new Map(Object.keys(props.sortState).map((key, index) => [key, index + 1]))
})

function columnSortDirection(column: ResolvedTableColumn<Row>) {
  if (!column.sortable)
    return
  const key = columnSortKey(column)
  if (props.sortState) {
    return sortRanks.value?.has(key)
      ? props.sortState[key]
      : undefined
  }
  return props.sort?.key === key
    ? props.sort.direction
    : undefined
}

function sortPriority(column: ResolvedTableColumn<Row>) {
  const ranks = sortRanks.value
  return ranks && ranks.size > 1
    ? ranks.get(columnSortKey(column))
    : undefined
}

function sortDescription(column: ResolvedTableColumn<Row>) {
  const priority = sortPriority(column)
  const direction = columnSortDirection(column)
  if (priority && direction)
    return locale.value.table.sortPriority?.(priority, direction)
}

function toggleColumnSort(column: ResolvedTableColumn<Row>) {
  const key = columnSortKey(column)
  const direction = columnSortDirection(column)
  const order = !direction
    ? 'asc'
    : direction === 'asc'
      ? 'desc'
      : undefined
  if (props.sortState) {
    const next = { ...props.sortState }
    if (order)
      next[key] = order
    else delete next[key]
    emit('update:sortState', next)
    emit('columnSort', { column, key, order })
    return
  }
  emit('sortChange', order
    ? { key, direction: order }
    : undefined)
}

function handleHeaderDoubleClick(event: MouseEvent, column: TableColumn<Row>, index: number) {
  if (!headerHandles.value)
    return
  const header = event.currentTarget as HTMLTableCellElement
  // 留白可能落在表头内边距或内容容器中，排序按钮和插槽控件保留自己的交互。
  if ((event.target === header || event.target === header.firstElementChild) && resize.canResize(column, index))
    resetColumnWidth(column.key)
}

function columnAriaSort(column: ResolvedTableColumn<Row>) {
  // aria-sort 只标记首列，其他已排序列通过按钮描述提供方向和优先级
  if ((sortPriority(column) ?? 0) > 1)
    return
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
    :class="[
      ns.b(), ns.m(componentSize), ns.is('bordered', border), ns.is('striped', stripe),
      ns.is('loading', loading), ns.is('empty', !hasRows && !loading),
    ]"
    :aria-busy="loading || undefined"
  >
    <div class="relative flex min-h-0 max-w-full flex-1 overflow-hidden" :class="loading && !hasRows ? 'min-h-36' : undefined">
      <Scrollbar
        v-if="hasRows || showHeaderWhenEmpty"
        ref="scrollbar"
        class="min-h-0 flex-1 [--z-scrollbar-track-inset-block-start:calc(var(--table-header-height)+0.25rem)]"
        :class="[!hasRows && 'absolute! inset-0', editing && '[--z-scrollbar-track-inset-block-end:var(--table-ruler-height)]']"
        :always="scrollbarAlwaysOn"
        :inert="loading || undefined"
        height="auto"
        horizontal
        @scroll="handleTableScroll"
      >
        <!-- 首末列使用对称留白，并容纳覆盖式滚动条，显隐时不跳动 -->
        <table ref="table" :class="[ns.e('table'), ns.is('bordered', border)]" :style="resolvedTableStyle">
          <colgroup>
            <col v-for="column in computedColumns" :key="column.key" :style="columnStyle(column, computedColumns)">
          </colgroup>
          <thead :class="ns.e('header')">
            <tr class="h-(--table-header-height) font-bold text-z-text-secondary" :class="{ small: 'text-z-xs', default: 'text-z-sm', large: 'text-z' }[componentSize]">
              <th
                v-for="(column, columnIndex) in computedColumns"
                :key="column.key"
                :class="[
                  ns.e('header-cell'),
                  ns.is('sortable', !!column.sortable),
                  ns.is('sorted', !!columnSortDirection(column)),
                  headerHandles && !column.sticky && resize.canResize(column, columnIndex) && 'relative',
                  cellLayoutClasses[columnIndex],
                  alignClass({ ...column, align: column.headerAlign ?? props.headerAlign ?? 'center' }),
                  column.sticky && 'bg-(--z-table-header-bg)',
                  stickyClass(column, true),
                ]"
                :style="stickyStyle(column)"
                scope="col"
                :aria-sort="columnAriaSort(column)"
                @dblclick="handleHeaderDoubleClick($event, column, columnIndex)"
              >
                <div
                  :class="[cellContentClass(column), resize.canResize(column, columnIndex) && 'overflow-clip [overflow-clip-margin:4px]']"
                  :data-column-motion="column.sticky ? undefined : column.key"
                >
                  <button
                    v-if="column.sortable"
                    type="button"
                    :class="ns.e('sort')"
                    :aria-label="sortButtonLabel(column)"
                    :aria-description="sortDescription(column)"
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
                <TableResizeHandle
                  v-if="headerHandles && resize.canResize(column, columnIndex)"
                  :resize="resize"
                  :column="column"
                  :width="resizeHandleWidth(column, columnIndex)"
                  :raised="!canScrollRight && computedColumns[columnIndex + 1]?.sticky === 'right'"
                  @reset="resetColumnWidth(column.key)"
                />
              </th>
            </tr>
          </thead>
          <tbody :class="[ns.e('body'), ns.is('expandable', !!slots.expanded)]">
            <template v-for="(row, index) in displayRows" :key="rowKeys[index]">
              <tr :class="rowClass(row, index)" :aria-selected="selectedKeys.has(rowKeys[index]!) || undefined">
                <template v-for="(column, columnIndex) in computedColumns" :key="column.key">
                  <td
                    v-if="cellOptions?.[index]?.[columnIndex]?.rowspan !== 0 && cellOptions?.[index]?.[columnIndex]?.colspan !== 0"
                    :class="[
                      ns.e('cell'),
                      resize.canResize(column, columnIndex) && 'overflow-clip',
                      cellLayoutClasses[columnIndex],
                      alignClass(column),
                      bodyTextClass,
                      column.contentClass,
                      stickyClass(column),
                    ]"
                    v-bind="cellOptions?.[index]?.[columnIndex]"
                    :style="stickyStyle(column)"
                    @click="handleCellClick($event, row, column)"
                    @dblclick="handleCellClick($event, row, column)"
                  >
                    <div :class="ns.e('cell-inner')" :data-column-motion="column.sticky ? undefined : column.key">
                      <div
                        :class="[ns.e('cell-content'), cellContentClass(column), { truncate: tooltips[columnIndex] && !slots[column.key] }]"
                        :data-overflow-tooltip="tooltips[columnIndex] ? columnIndex : undefined"
                      >
                        <slot
                          :name="column.key"
                          :row="row"
                          :value="slots[column.key] ? cellValue(row, column.key) : undefined"
                          :display-value="slots[column.key] ? cellDisplayValue(column, row) : undefined"
                          :index="index"
                        >
                          <Checkbox
                            v-if="column.kind === 'selection'"
                            :model-value="selectedKeys.has(rowKeys[index]!)"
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
              <Transition v-if="slots.expanded" :css="false" @enter="expandMotion.enter" @leave="expandMotion.leave">
                <tr v-if="rowExpanded[index]!.value" :class="ns.e('expanded-row')">
                  <td :colspan="computedColumns.length" class="p-0">
                    <div data-expanded-content :class="ns.e('expanded-content')">
                      <div :class="ns.e('expanded-panel')">
                        <slot name="expanded" :row="row" :index="index" />
                      </div>
                    </div>
                  </td>
                </tr>
              </Transition>
            </template>
          </tbody>
          <tfoot v-if="summary || editing" :class="ns.e('footer')">
            <tr v-if="summary" class="h-(--table-header-height) font-bold">
              <td
                v-for="(column, index) in computedColumns"
                :key="column.key"
                :class="[ns.e('footer-cell'), cellLayoutClasses[index], alignClass(column), resize.canResize(column, index) && 'overflow-clip', bodyTextClass, column.contentClass, stickyClass(column)]"
                :style="stickyStyle(column)"
              >
                <component :is="summary[index]" v-if="isVNode(summary[index])" />
                <template v-else>
                  {{ summary[index] }}
                </template>
              </td>
            </tr>
            <tr v-if="editing" :class="ns.e('ruler')" :aria-label="locale.table.adjustWidths">
              <td
                v-for="(column, index) in computedColumns"
                :key="column.key"
                :class="[ns.e('ruler-cell'), !column.sticky && 'relative', stickyClass(column), ns.is('adjustable', !!resize.canResize(column, index))]"
                :style="stickyStyle(column)"
                @dblclick="resize.canResize(column, index) && resetColumnWidth(column.key)"
              >
                <TableResizeHandle
                  v-if="resize.canResize(column, index)"
                  :resize="resize"
                  :column="column"
                  :width="Math.round(resizeHandleWidth(column, index))"
                  :raised="!canScrollRight && computedColumns[index + 1]?.sticky === 'right'"
                  @reset="resetColumnWidth(column.key)"
                />
                <span v-else :class="ns.e('ruler-value')">{{ Math.round(resizeHandleWidth(column, index)) }}</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </Scrollbar>
      <div ref="resizeGuide" :class="[ns.e('resize-guide'), ns.is('ruler', editing)]" aria-hidden="true" hidden />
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
        <div ref="tooltipContent" :class="ns.e('tooltip')">
          {{ overflowText }}
        </div>
      </Popover>
      <div
        v-if="!hasRows"
        :class="[ns.e('empty'), showHeaderWhenEmpty && 'relative mt-(--table-header-height)', !slots.empty && 'pointer-events-none']"
      >
        <slot v-if="!loading" name="empty">
          <Empty :title="emptyText ?? locale.common.empty" surface="none" class="w-full max-w-80" />
        </slot>
      </div>
      <!-- 加载反馈属于表格自身，独立使用和服务端渲染都不依赖宿主注册指令。 -->
      <div
        v-if="loading"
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
