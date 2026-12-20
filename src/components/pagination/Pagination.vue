<script setup lang="ts">
import type { PaginationProps } from './types'
import type { PagerItem } from './utils/pagination'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Ellipsis } from '@lucide/vue'
import { useRafFn, useResizeObserver } from '@vueuse/core'
import { clamp } from 'es-toolkit'
import { computed, shallowRef, TransitionGroup, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'

import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import IconButton from '../icon-button/IconButton.vue'
import Select from '../select/Select.vue'
import {
  getCurrentPage,
  getPagerItems,
  getPageSizeOptions,
  getTotalPages,
  PAGE_JUMP,
} from './utils/pagination'

const props = withDefaults(defineProps<PaginationProps>(), { popperClass: '' })
const emit = defineEmits<{
  'update:currentPage': [page: number]
  'update:pageSize': [pageSize: number]
  'currentChange': [page: number]
  'sizeChange': [pageSize: number]
}>()

const ns = useNamespace('pagination')
const componentSize = useComponentSize(() => props.size, 'small')

const locale = useLocale()

// 传入值时由父组件决定是否接受变更，即使只监听 current-change 或 size-change
const localPage = shallowRef(1)
const localPageSize = shallowRef(20)
const pagination = computed(() => ({
  currentPage: props.currentPage ?? localPage.value,
  pageSize: props.pageSize ?? localPageSize.value,
  total: Number.isFinite(props.total)
    ? Math.max(0, Math.trunc(props.total))
    : 0,
  pageSizes: props.pageSizes,
}))
const totalPages = computed(() => getTotalPages(pagination.value))
const currentPage = computed(() => getCurrentPage(pagination.value, totalPages.value))
const pageSizeOptions = computed(() => getPageSizeOptions(pagination.value, locale.value.pagination.pageSize))
const pagerItems = computed(() => getPagerItems(totalPages.value, currentPage.value))
const adjacentPagerItems = computed(() => {
  const count = Math.min(3, totalPages.value)
  const start = Math.max(1, Math.min(currentPage.value - 1, totalPages.value - count + 1))
  return Array.from({ length: count }, (_, index) => start + index)
})
const compactPagerItems = computed<PagerItem[]>(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 5)
    return Array.from({ length: total }, (_, index) => index + 1)
  if (current <= 3)
    return [1, 2, 3, 'next', total]
  if (current >= total - 2)
    return [1, 'prev', total - 2, total - 1, total]
  return [1, 'prev', current, 'next', total]
})

const controlsRef = useTemplateRef<HTMLElement>('controls')
const totalLabelRef = useTemplateRef<HTMLElement>('totalLabel')
const sizeControlRef = useTemplateRef<HTMLElement>('sizeControl')
const pagerRef = useTemplateRef<HTMLElement>('pager')
const pagerGroupRefs = useTemplateRef<HTMLElement[]>('pagerGroup')
const activePagerVariant = shallowRef(0)
const showPageSize = shallowRef(true)

// 页码位数和字体都会影响宽度，沿用已有密度方案并按实际占用空间选择
function updatePagerLayout() {
  const controls = controlsRef.value
  const sizeControl = sizeControlRef.value
  const pager = pagerRef.value
  const groups = pagerGroupRefs.value
  if (!controls?.clientWidth || !sizeControl || !pager || !groups?.length)
    return

  const widths = groups.map(group => group.getBoundingClientRect().width)
  const navigationWidth = pager.getBoundingClientRect().width - widths[activePagerVariant.value]!
  const gap = Number.parseFloat(getComputedStyle(controls).columnGap)
  const hasTotal = totalLabelRef.value && getComputedStyle(totalLabelRef.value).display !== 'none'
  const spaceWithSize = controls.clientWidth - sizeControl.getBoundingClientRect().width - gap * (hasTotal ? 2 : 1) - navigationWidth
  showPageSize.value = widths[0]! <= spaceWithSize
  const available = showPageSize.value
    ? spaceWithSize
    : controls.clientWidth - gap * (hasTotal ? 1 : 0) - navigationWidth
  activePagerVariant.value = widths.reduce((selected, width, index) => width <= available
    ? index
    : selected, 0)
}

// 下一帧再切换布局，避免在 ResizeObserver 通知中再次改变被观察元素尺寸
const { pause: pauseLayout, resume: scheduleLayout } = useRafFn(() => {
  pauseLayout()
  updatePagerLayout()
}, { immediate: false })
useResizeObserver(() => [
  controlsRef.value,
  sizeControlRef.value,
  pagerRef.value,
  ...(pagerGroupRefs.value ?? []),
], scheduleLayout)

function changePageSize(value: number | undefined) {
  if (props.disabled || value === undefined || value === pagination.value.pageSize)
    return
  if (props.pageSize === undefined)
    localPageSize.value = value
  emit('update:pageSize', value)
  emit('sizeChange', value)
}

function setCurrentPage(target: number) {
  if (props.currentPage === undefined)
    localPage.value = target
  emit('update:currentPage', target)
  emit('currentChange', target)
}

watch(totalPages, (count) => {
  if (pagination.value.currentPage > count)
    setCurrentPage(count)
})

function goToPage(target: number) {
  const next = clamp(target, 1, totalPages.value)
  if (!props.disabled && next !== currentPage.value)
    setCurrentPage(next)
}

const pageSizeClasses = {
  small: 'h-z-control-sm min-w-z-control-sm text-xs',
  default: 'h-z-control min-w-z-control text-z',
  large: 'h-z-control-lg min-w-z-control-lg text-z-lg',
}

function paginationPageClass(page: number) {
  return [
    ns.e('page'),
    ns.is('active', page === currentPage.value),
    pageSizeClasses[componentSize.value],
    'inline-flex shrink-0 items-center justify-center rounded-z border-0 px-2 font-bold leading-none whitespace-nowrap transition-colors duration-z-fast ease-z-standard outline-none',
    page === currentPage.value
      ? 'cursor-default bg-(--z-pagination-active-bg) text-(--z-pagination-active-color)'
      : 'cursor-pointer bg-z-fill-quaternary text-z-text hover:bg-z-bg-text-hover focus-visible:ring-2 focus-visible:ring-z-control-outline focus-visible:ring-offset-2 focus-visible:ring-offset-z-bg-container',
  ]
}
</script>

<template>
  <footer
    v-if="!hideOnSinglePage || totalPages > 1"
    :class="[ns.b(), ns.m(componentSize), ns.is('disabled', disabled)]"
    class="@container/pagination mt-2 min-h-10 min-w-0 shrink-0 px-0 py-1"
  >
    <div
      ref="controls"
      class="grid min-w-0 items-center gap-2 @min-[36rem]/pagination:gap-3"
      :class="showPageSize ? 'grid-cols-[auto_minmax(0,1fr)] @min-[36rem]/pagination:grid-cols-[minmax(0,1fr)_auto_auto]' : 'grid-cols-1 @min-[36rem]/pagination:grid-cols-[minmax(0,1fr)_auto]'"
    >
      <span ref="totalLabel" class="hidden min-w-0 truncate text-z-sm font-emphasis text-z-text-secondary @min-[36rem]/pagination:block" :class="ns.e('total')">
        {{ locale.pagination.total(pagination.total) }}
      </span>
      <div ref="sizeControl" class="w-28 shrink-0" :class="[ns.e('sizes'), showPageSize ? undefined : 'pointer-events-none invisible fixed']">
        <Select
          v-if="showPageSize"
          :model-value="pagination.pageSize"
          :aria-label="locale.pagination.sizeLabel"
          :options="pageSizeOptions"
          :popper-class="popperClass"
          :disabled="disabled"
          :size="componentSize"
          class="w-full"
          @update:model-value="changePageSize"
        />
      </div>

      <nav
        ref="pager"
        :class="ns.e('pager')"
        :aria-label="locale.pagination.label"
        class="flex shrink-0 items-center justify-self-end gap-2"
      >
        <IconButton
          :class="ns.e('prev')"
          :size="componentSize"
          :disabled="disabled || currentPage <= 1"
          :aria-label="locale.pagination.previous"
          @click="goToPage(currentPage - 1)"
        >
          <ChevronLeft class="size-4" />
        </IconButton>

        <div
          v-for="(items, variant) in [[currentPage], adjacentPagerItems, compactPagerItems, pagerItems]"
          :key="variant"
          class="shrink-0"
          :class="[ns.e('pages'), variant === activePagerVariant ? undefined : 'pointer-events-none invisible fixed size-0 overflow-hidden']"
          :inert="variant !== activePagerVariant || undefined"
        >
          <!-- 隐藏方案保留实际尺寸供测量，外层隔离溢出与交互 -->
          <div ref="pagerGroup" class="flex w-max items-center gap-2">
            <!-- 只有可见布局参与动画，避免从隐藏的测量位置滑入 -->
            <component
              :is="variant === activePagerVariant ? TransitionGroup : 'div'"
              v-bind="variant === activePagerVariant ? { name: 'z-pagination', leaveActiveClass: 'hidden' } : { class: 'contents' }"
            >
              <!-- 位移和变色分层，避免移动时打断按钮的颜色过渡 -->
              <span v-for="item in items" :key="item" class="flex">
                <IconButton
                  v-if="typeof item !== 'number'"
                  text
                  :size="componentSize"
                  :disabled="disabled"
                  :class="[ns.e('jump'), disabled ? undefined : 'group/jump']"
                  :aria-label="item === 'prev' ? locale.pagination.previousPages(PAGE_JUMP) : locale.pagination.nextPages(PAGE_JUMP)"
                  @click="goToPage(currentPage + (item === 'prev' ? -PAGE_JUMP : PAGE_JUMP))"
                >
                  <Ellipsis aria-hidden="true" class="group-hover/jump:hidden group-focus-visible/jump:hidden" />
                  <component :is="item === 'prev' ? ChevronsLeft : ChevronsRight" aria-hidden="true" class="hidden group-hover/jump:block group-focus-visible/jump:block" />
                </IconButton>
                <button
                  v-else
                  type="button"
                  :class="paginationPageClass(item)"
                  :disabled="disabled || item === currentPage"
                  :aria-current="item === currentPage ? 'page' : undefined"
                  @click="goToPage(item)"
                >
                  {{ item }}
                </button>
              </span>
            </component>
          </div>
        </div>

        <IconButton
          :class="ns.e('next')"
          :size="componentSize"
          :disabled="disabled || currentPage >= totalPages"
          :aria-label="locale.pagination.next"
          @click="goToPage(currentPage + 1)"
        >
          <ChevronRight class="size-4" />
        </IconButton>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.z-pagination-move {
  transition: transform var(--z-motion-fast) var(--z-ease-standard);
}

/* 首页跟随上一页按钮一起定位，避免省略号收起时两者重叠 */
.z-pagination-move:first-child {
  transition-duration: 0s;
}

.z-pagination-enter-active {
  transition: opacity var(--z-motion-fast) var(--z-ease-standard);
}

@media (prefers-reduced-motion: no-preference) {
  .z-pagination-enter-from {
    opacity: 0;
  }
}
</style>
