import type { Ref } from 'vue'
import type { ResolvedTableColumn, TableProps, TableTooltipOptions } from '../types'
import { useEventListener, useResizeObserver, useTimeoutFn } from '@vueuse/core'
import { computed, inject, onUpdated, shallowRef } from 'vue'
import { tableConfigKey } from '../../config-provider/context'

const interactive = '[data-z-popover-trigger], .sr-only, [aria-haspopup], [aria-describedby], [role="button"], button, a, input, select, textarea, [contenteditable], [data-overflow-tooltip="false"]'

function clippedText(target: Element, cell: HTMLElement) {
  // 插槽可能包含多行独立内容。只取光标所在的省略行，避免拼入隐藏字段或其他控件。
  const control = target.closest(interactive)
  if (control && cell.contains(control))
    return
  for (let node: Element | null = target; node && cell.contains(node); node = node.parentElement) {
    if (!(node instanceof HTMLElement) || node.clientWidth === 0)
      continue
    if (node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight)
      continue
    const style = getComputedStyle(node)
    const ellipsis = style.textOverflow === 'ellipsis' && node.scrollWidth > node.clientWidth
    const clamped = Number(style.webkitLineClamp) > 0 && node.scrollHeight > node.clientHeight
    if ((ellipsis || clamped) && !node.querySelector(interactive))
      return node
  }
}

export function useTableOverflow<Row extends object>(
  props: TableProps<Row>,
  columns: Readonly<Ref<ResolvedTableColumn<Row>[]>>,
  table: Readonly<Ref<HTMLTableElement | null>>,
  panel: Readonly<Ref<HTMLElement | null>>,
) {
  const config = inject(tableConfigKey, null)
  const settings = computed(() => columns.value.map((column) => {
    if (['selection', 'expander', 'actions'].includes(column.kind))
      return undefined
    const global = config?.value
    const enabled = column.showOverflowTooltip ?? props.showOverflowTooltip ?? global?.showOverflowTooltip ?? column.truncate
    if (!enabled)
      return undefined
    return {
      placement: 'top' as const,
      ...global?.tooltipOptions,
      ...typeof global?.showOverflowTooltip === 'object' && global.showOverflowTooltip,
      ...props.tooltipOptions,
      ...typeof props.showOverflowTooltip === 'object' && props.showOverflowTooltip,
      ...typeof column.showOverflowTooltip === 'object' && column.showOverflowTooltip,
    }
  }))

  const anchor = shallowRef<HTMLElement>()
  const text = shallowRef('')
  const candidate = shallowRef<HTMLElement>()
  const columnIndex = shallowRef(-1)
  const options = computed<TableTooltipOptions>(() => settings.value[columnIndex.value] ?? {})

  function refresh() {
    const el = candidate.value
    const cell = el?.closest<HTMLElement>('[data-overflow-tooltip]')
    if (!el || !cell || !el.isConnected || props.loading || cell.closest('table') !== table.value || clippedText(el, cell) !== el) {
      close()
      return
    }
    columnIndex.value = Number(cell.dataset.overflowTooltip)
    // 读取可见行，排除插槽中 display:none 的辅助文案。
    // eslint-disable-next-line unicorn/prefer-dom-node-text-content
    text.value = el.innerText.trim()
    if (!text.value)
      return close()
    anchor.value = el
  }
  const { start: scheduleShow, stop: cancelShow } = useTimeoutFn(refresh, () => options.value.showAfter ?? 0, { immediate: false })
  const { start: scheduleHide, stop: cancelHide } = useTimeoutFn(close, () => options.value.hideAfter ?? 200, { immediate: false })

  function close() {
    cancelShow()
    cancelHide()
    anchor.value = undefined
    candidate.value = undefined
  }
  function leave() {
    cancelShow()
    if (anchor.value)
      scheduleHide()
    else
      candidate.value = undefined
  }
  function hover(event: Event) {
    const target = event.target
    if (!(target instanceof Element) || props.loading)
      return
    const cell = target.closest<HTMLElement>('[data-overflow-tooltip]')
    if (!cell || cell.closest('table') !== table.value)
      return leave()
    const next = clippedText(target, cell)
    if (!next)
      return leave()
    cancelHide()
    if (candidate.value === next)
      return
    close()
    candidate.value = next
    columnIndex.value = Number(cell.dataset.overflowTooltip)
    if (options.value.showAfter && event.type !== 'focusin')
      scheduleShow()
    else
      refresh()
  }

  useEventListener(table, ['mouseover', 'focusin'], hover)
  useEventListener(table, ['mouseleave', 'focusout'], leave)
  useEventListener(panel, ['mouseenter', 'focusin'], () => {
    if (options.value.enterable !== false)
      cancelHide()
  })
  useEventListener(panel, ['mouseleave', 'focusout'], leave)
  onUpdated(() => {
    if (props.loading)
      close()
    else if (anchor.value)
      refresh()
  })
  useResizeObserver(anchor, () => {
    if (anchor.value)
      refresh()
  })
  return {
    anchor,
    text,
    options,
    settings,
    close,
  }
}
