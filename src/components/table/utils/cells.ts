import type { TableCellContext, TableColumn, TableProps } from '../types'
import { cellValue } from './columns'

export function cellAttributes<Row extends object>(props: TableProps<Row>, context: TableCellContext<Row>) {
  const { cellClassName, cellStyle, spanMethod } = props
  const span = spanMethod?.(context)
  return {
    rowspan: Array.isArray(span)
      ? span[0]
      : span?.rowspan,
    colspan: Array.isArray(span)
      ? span[1]
      : span?.colspan,
    class: typeof cellClassName === 'function'
      ? cellClassName(context)
      : cellClassName,
    style: typeof cellStyle === 'function'
      ? cellStyle(context)
      : cellStyle,
  }
}

export function sumColumn<Row extends object>(rows: Row[], column: TableColumn<Row>) {
  const values = rows.flatMap((row) => {
    const raw = cellValue(row, column.key)
    if (typeof raw !== 'number' && (typeof raw !== 'string' || !raw.trim()))
      return []
    const value = Number(raw)
    return Number.isFinite(value)
      ? [value]
      : []
  })
  if (!values.length)
    return ''
  const digits = values.reduce((precision, value) => {
    const [coefficient, exponent] = String(value).split('e')
    return Math.max(precision, (coefficient!.split('.')[1]?.length ?? 0) - Number(exponent ?? 0))
  }, 0)
  return Number(values.reduce((sum, value) => sum + value, 0).toFixed(Math.min(digits, 100)))
}
