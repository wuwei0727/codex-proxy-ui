import type { Ref } from 'vue'
import type { ScrollbarInstance } from '../../scrollbar/types'
import type { ResolvedTableColumn, TableProps } from '../types'
import type { useTableResize } from './useTableResize'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { computed, nextTick, reactive, shallowRef, watch } from 'vue'
import { useTableColumnMotion } from './useTableColumnMotion'

export function useTableLayout<Row extends object>(
  props: TableProps<Row>,
  table: Readonly<Ref<HTMLTableElement | null>>,
  scrollbar: Readonly<Ref<ScrollbarInstance | null>>,
  resize: ReturnType<typeof useTableResize<Row>>,
) {
  const columns = resize.columns
  const leftEdge = computed(() => columns.value.filter(column => column.sticky === 'left').at(-1))
  const rightEdge = computed(() => columns.value.find(column => column.sticky === 'right'))
  const canScrollLeft = shallowRef(false)
  const canScrollRight = shallowRef(false)
  const flexibleWidths = reactive<number[]>([])
  let viewportWidth = 0
  let followRight = false

  function resetLayout() {
    resize.resetLayout()
    followRight = false
  }

  watch(() => props.columns.map(column => column.key), resetLayout)
  watch(() => props.loading, (loading) => {
    if (loading)
      resize.cancel()
  })
  const motion = useTableColumnMotion(table, () => columns.value.map(column => column.key), () => {
    updateLayout()
    revealFocus()
  })

  function resetColumnWidth(key: string) {
    if (!resize.clearWidth(key))
      return
    // 释放拖动时临时固定的列宽，让弹性列重新分配余量。
    resetLayout()
    afterResize(key)
    void nextTick(revealFocus)
  }

  function stickyClass(column: ResolvedTableColumn<Row>, header = false) {
    if (!column.sticky)
      return
    return [
      'sticky',
      header ? 'z-40' : 'z-20',
      canScrollLeft.value && column.sticky === 'left' && 'shadow-[8px_0_14px_-14px_var(--z-color-shadow)]',
      canScrollRight.value && column.sticky === 'right' && 'shadow-[-8px_0_14px_-14px_var(--z-color-shadow)]',
    ]
  }

  // 弹性列的实际宽度包含容器分配的余量。
  function resizeHandleWidth(column: ResolvedTableColumn<Row>, index: number) {
    return column.fixedWidth
      ? column.basisWidth
      : flexibleWidths[index] ?? column.basisWidth
  }

  function updateScroll() {
    const wrap = scrollbar.value?.wrapRef
    if (!wrap)
      return
    const right = wrap.scrollLeft + wrap.clientWidth
    canScrollLeft.value = wrap.scrollLeft > 1
    canScrollRight.value = right < wrap.scrollWidth - 1
  }

  function updateLayout() {
    const wrap = scrollbar.value?.wrapRef
    const cells = table.value?.tHead?.rows?.[0]?.cells
    if (!wrap || !cells)
      return
    if (viewportWidth !== wrap.clientWidth) {
      if (viewportWidth)
        motion.cancel()
      viewportWidth = wrap.clientWidth
      resetLayout()
    }
    columns.value.forEach((column, index) => {
      if (resize.editing.value || (!column.fixedWidth && resize.canResize(column, index)))
        flexibleWidths[index] = cells[index]?.offsetWidth || column.basisWidth
    })
    // 调宽或还原末端列时跟随实际表宽，避免手柄滑到右侧固定列下方。
    if (followRight) {
      wrap.scrollLeft = wrap.scrollWidth - wrap.clientWidth
      followRight = motion.isMoving()
    }
    scrollbar.value?.update()
    updateScroll()
  }

  // 浏览器聚焦时只避开滚动容器的边界，仍有可能把控件留在固定列或合计行下方。
  function revealFocus() {
    const root = table.value
    const wrap = scrollbar.value?.wrapRef
    const target = root?.ownerDocument.activeElement
    if (!root || !wrap || !target?.matches(':focus-visible') || target.closest('table') !== root)
      return
    const cell = target.closest('td, th')
    const rect = (target.closest('label') ?? target).getBoundingClientRect()
    const viewport = wrap.getBoundingClientRect()
    if (cell && !cell.classList.contains('sticky') && !cell.querySelector(':scope > [data-expanded-content]') && wrap.scrollWidth > wrap.clientWidth) {
      const left = viewport.left + stickyWidth(leftEdge.value)
      const right = viewport.right - stickyWidth(rightEdge.value)
      if (rect.left < left)
        wrap.scrollLeft -= left - rect.left + 4
      else if (rect.right > right)
        wrap.scrollLeft += rect.right - right + 4
    }
    if (cell?.closest('tbody') && wrap.scrollHeight > wrap.clientHeight) {
      const top = viewport.top + (root.tHead?.offsetHeight ?? 0)
      const bottom = viewport.bottom - (root.tFoot?.offsetHeight ?? 0)
      if (rect.top < top)
        wrap.scrollTop -= top - rect.top + 4
      else if (rect.bottom > bottom)
        wrap.scrollTop += rect.bottom - bottom + 4
    }
  }

  function afterResize(key: string, event?: PointerEvent | KeyboardEvent) {
    followRight = !canScrollRight.value && resize.isEndColumn(key)
    if (event?.type === 'keydown')
      void nextTick(revealFocus)
    else
      motion.requestResize()
  }

  // 从面板进入时直接聚焦可见刻度。窄屏的首列可能比两侧固定列之间的空间更宽。
  watch(resize.editing, (editing) => {
    const wrap = scrollbar.value?.wrapRef
    const row = table.value?.tFoot?.rows
    if (!editing || !wrap || !row?.length)
      return
    const handles = Array.from(row[row.length - 1]!.querySelectorAll<HTMLElement>('[role="separator"]'))
    const viewport = wrap.getBoundingClientRect()
    const left = viewport.left + stickyWidth(leftEdge.value)
    const right = viewport.right - stickyWidth(rightEdge.value)
    const visible = handles.find((handle) => {
      const rect = handle.getBoundingClientRect()
      return rect.left >= left && rect.right <= right
    })
    const target = visible ?? handles.find(handle => handle.getBoundingClientRect().right > left) ?? handles.at(-1)
    if (!target)
      return
    if (!visible)
      wrap.scrollLeft += target.getBoundingClientRect().right - right
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, { flush: 'post' })

  useEventListener(table, 'focusin', () => nextTick(revealFocus))
  // 表头与表格等宽。行展开只改变表体高度，交给滚动条的内容监听器处理。
  useResizeObserver(() => [scrollbar.value?.wrapRef, table.value?.tHead].filter(Boolean), updateLayout)
  watch([
    table,
    columns,
    resize.editing,
    () => props.border,
    () => props.allowDragLastColumn,
  ], updateLayout, { flush: 'post' })

  return {
    canScrollRight,
    stickyClass,
    resizeHandleWidth,
    resetColumnWidth,
    updateScroll,
    afterResize,
  }
}

function stickyWidth<Row extends object>(column?: ResolvedTableColumn<Row>) {
  return column
    ? (column.stickyOffset ?? 0) + column.basisWidth
    : 0
}
