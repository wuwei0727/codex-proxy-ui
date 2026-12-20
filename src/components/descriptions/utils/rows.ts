import type { Slots, VNode } from 'vue'
import type { DescriptionsItemProps } from '../types'
import { camelize } from 'vue'

function positiveInteger(value = 1) {
  return Number.isFinite(value)
    ? Math.max(1, Math.trunc(value))
    : 1
}

function length(value?: string | number) {
  return typeof value === 'number' || (value && /^\d+(?:\.\d+)?$/.test(value))
    ? `${value}px`
    : value
}

function cell(node: VNode, index: number, labelWidth?: string | number) {
  const props: DescriptionsItemProps = Object.fromEntries(Object.entries(node.props ?? {}).map(([key, value]) => [
    camelize(key),
    value,
  ]))
  const width = length(props.width)
  const minWidth = length(props.minWidth)
  const label = length(props.labelWidth ?? labelWidth)
  const align = props.align ?? 'left'
  return {
    key: node.key ?? index,
    span: positiveInteger(props.span),
    rowspan: positiveInteger(props.rowspan),
    className: props.className,
    labelClassName: props.labelClassName,
    style: { width, minWidth, textAlign: align },
    labelStyle: { width: label ?? width, minWidth, textAlign: props.labelAlign ?? align },
    inlineLabelStyle: { width: label },
    label: () => (node.children as Slots | null)?.label?.() ?? props.label ?? '',
    content: node,
  }
}

export function descriptionRows(nodes: VNode[], columns: number, labelWidth?: string | number) {
  const count = positiveInteger(columns)
  const rows: ReturnType<typeof cell>[][] = []
  const occupiedUntil: number[] = []
  let cursor = 0
  for (const [index, node] of nodes.entries()) {
    let row = rows.length - 1
    // 跳过上一行向下合并的列，不让本行的跨列项与其重叠。
    while (true) {
      if (cursor >= count || row < 0) {
        rows.push([])
        row++
        cursor = 0
      }
      if ((occupiedUntil[cursor] ?? 0) <= row)
        break
      cursor++
    }
    const item = cell(node, index, labelWidth)
    let end = cursor + 1
    const limit = index === nodes.length - 1
      ? count
      : Math.min(count, cursor + item.span)
    while (end < limit && (occupiedUntil[end] ?? 0) <= row)
      end++
    item.span = end - cursor
    if (item.rowspan > 1) {
      for (let column = cursor; column < end; column++)
        occupiedUntil[column] = row + item.rowspan
    }
    rows[row]!.push(item)
    cursor = end
  }
  return rows
}
