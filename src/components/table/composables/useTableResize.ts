import type { TableColumn, TableProps } from '../types'
import { computed, shallowRef } from 'vue'
import { resolveColumns } from '../utils/columns'

export function useTableResize<Row extends object>(
  props: TableProps<Row>,
  onResize: (width: number, oldWidth: number, column: TableColumn<Row>, event: PointerEvent | KeyboardEvent) => void,
) {
  const widths = shallowRef(new Map<string, number>())
  const columns = computed(() => resolveColumns(props.columns.map((column) => {
    const width = widths.value.get(column.key)
    return width === undefined
      ? column
      : { ...column, width }
  })))
  let drag: { pointer: number, x: number, width: number, column: TableColumn<Row>, initialWidths: Map<string, number> } | undefined

  function canResize(column: TableColumn<Row>, index: number) {
    return (column.resizable ?? props.border) && (props.allowDragLastColumn !== false || index < columns.value.length - 1)
  }

  function resize(column: TableColumn<Row>, value: number, previous?: number) {
    const width = Math.max(column.minWidth ?? 30, Math.round(value))
    if (width !== previous)
      widths.value = new Map(widths.value).set(column.key, width)
    return width
  }

  function start(event: PointerEvent, column: TableColumn<Row>) {
    const handle = event.currentTarget as HTMLElement
    if (event.button !== 0 || drag || !handle.parentElement)
      return
    handle.setPointerCapture(event.pointerId)
    drag = {
      pointer: event.pointerId,
      x: event.clientX,
      width: handle.parentElement.offsetWidth,
      column,
      initialWidths: widths.value,
    }
  }

  function move(event: PointerEvent) {
    if (drag?.pointer === event.pointerId)
      resize(drag.column, drag.width + event.clientX - drag.x)
  }

  function finish(event: PointerEvent) {
    if (!drag || drag.pointer !== event.pointerId)
      return
    const { column, x, width } = drag
    const next = resize(column, width + event.clientX - x)
    if (next === width)
      return cancel()
    drag = undefined
    onResize(next, width, column, event)
  }

  function cancel() {
    if (drag) {
      widths.value = drag.initialWidths
      drag = undefined
    }
  }

  function keydown(event: KeyboardEvent, column: TableColumn<Row>) {
    const header = (event.currentTarget as HTMLElement).parentElement
    if (!header || !['ArrowLeft', 'ArrowRight'].includes(event.key))
      return
    event.preventDefault()
    const width = header.offsetWidth
    const next = resize(column, width + (event.key === 'ArrowLeft'
      ? -8
      : 8), width)
    if (width !== next)
      onResize(next, width, column, event)
  }

  return {
    columns,
    canResize,
    start,
    move,
    finish,
    cancel,
    keydown,
  }
}
