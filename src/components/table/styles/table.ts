import type { ResolvedTableColumn, TableRow } from '../types'
import { minimumTableWidth } from '../utils/columns'

export function tableStyle<Row extends TableRow>(columns: ResolvedTableColumn<Row>[]) {
  // 全部列都固定时按总宽度展示，避免浏览器再次均分剩余空间。
  if (columns.every(column => column.fixedWidth))
    return { width: `${minimumTableWidth(columns)}px` }
  return { width: `max(100%, ${minimumTableWidth(columns)}px)` }
}

export function columnStyle<Row extends TableRow>(
  column: ResolvedTableColumn<Row>,
  columns: ResolvedTableColumn<Row>[],
) {
  const fixedWidth = columns.reduce((total, item) => total + (item.fixedWidth ? item.basisWidth : 0), 0)
  const flexibleWidth = minimumTableWidth(columns) - fixedWidth
  const ratio = flexibleWidth > 0
    ? column.basisWidth / flexibleWidth
    : 0

  return {
    width: column.fixedWidth
      ? `${column.basisWidth}px`
      // 用容器宽度分配剩余空间；col 的百分比 calc 会被固定表格布局忽略。
      : `max(${column.basisWidth}px, calc(${ratio * 100}cqw - ${fixedWidth * ratio}px))`,
    minWidth: `${column.basisWidth}px`,
  }
}

export function stickyStyle<Row extends TableRow>(column: ResolvedTableColumn<Row>) {
  if (!column.sticky)
    return undefined
  return { [column.sticky]: `${column.stickyOffset ?? 0}px` }
}

export function alignClass<Row extends TableRow>(column: ResolvedTableColumn<Row>) {
  if (column.align === 'center')
    return 'text-center'
  if (column.align === 'right')
    return 'text-right'
  return 'text-left'
}

export function cellContentClass<Row extends TableRow>(column: ResolvedTableColumn<Row>) {
  if (column.kind === 'selection' || column.kind === 'expander') {
    return [
      'flex min-w-0 items-center overflow-visible leading-none',
      column.align === 'right'
        ? 'justify-end'
        : column.align === 'center'
          ? 'justify-center'
          : 'justify-start',
    ]
  }
  if (column.kind === 'actions')
    return 'min-w-0 overflow-visible'
  return [
    'min-w-0',
    column.truncate ? 'truncate' : undefined,
  ]
}
