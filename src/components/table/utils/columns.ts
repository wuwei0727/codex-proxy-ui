import type { ResolvedTableColumn, TableColumn, TableColumnAlign, TableColumnKind, TableColumnSize, TableRow } from '../types'

type TableColumnSticky = 'left' | 'right'

interface ColumnRecipe {
  size: TableColumnSize
  basisWidth?: number
  fixedWidth?: boolean
  align: TableColumnAlign
  truncate: boolean
  contentClass?: string
  paddingClass?: string
  sticky?: TableColumnSticky
}

const columnWidths: Record<TableColumnSize, number> = {
  'xs': 64,
  'sm': 88,
  'md': 112,
  'lg': 144,
  'xl': 184,
  '2xl': 240,
  '3xl': 288,
  '4xl': 352,
}

const columnRecipes: Record<TableColumnKind, ColumnRecipe> = {
  text: {
    size: '2xl',
    align: 'left',
    truncate: true,
  },
  identity: {
    size: '2xl',
    align: 'left',
    truncate: true,
  },
  meta: {
    size: 'lg',
    align: 'left',
    truncate: true,
    contentClass: 'text-z-text-secondary',
  },
  status: {
    size: 'md',
    align: 'center',
    truncate: false,
  },
  numeric: {
    size: 'md',
    align: 'right',
    truncate: false,
    contentClass: 'font-mono tabular-nums text-z-text-secondary',
  },
  datetime: {
    size: 'xl',
    align: 'left',
    truncate: false,
    contentClass: 'whitespace-nowrap font-mono text-z-sm tabular-nums text-z-text-secondary',
  },
  mono: {
    size: 'xl',
    align: 'left',
    truncate: true,
    contentClass: 'font-mono text-z-sm font-emphasis',
  },
  index: {
    size: 'xs',
    fixedWidth: true,
    align: 'center',
    truncate: false,
    contentClass: 'font-mono tabular-nums text-z-text-secondary',
  },
  selection: {
    size: 'xs',
    basisWidth: 48,
    fixedWidth: true,
    align: 'center',
    truncate: false,
    paddingClass: 'px-2',
    sticky: 'left',
  },
  expander: {
    size: 'xs',
    basisWidth: 40,
    fixedWidth: true,
    align: 'center',
    truncate: false,
    paddingClass: 'px-2',
    sticky: 'left',
  },
  actions: {
    size: 'md',
    fixedWidth: true,
    align: 'center',
    truncate: false,
    paddingClass: 'px-3',
    sticky: 'right',
  },
  custom: {
    size: 'lg',
    align: 'left',
    truncate: false,
  },
}

export function defineTableColumns<Row extends TableRow>(columns: TableColumn<Row>[]) {
  return columns
}

export function resolveColumns<Row extends TableRow>(
  columns: TableColumn<Row>[],
): ResolvedTableColumn<Row>[] {
  const resolved = columns.map((column): ResolvedTableColumn<Row> => {
    const kind = column.type === 'selection' || column.type === 'index'
      ? column.type
      : column.kind ?? 'text'
    const recipe = columnRecipes[kind]
    // 显式尺寸决定起始宽度，minWidth 可单独限制向左拖动的范围。
    const preferredWidth = column.size && recipe.basisWidth == null
      ? columnWidths[column.size]
      : column.minWidth ?? recipe.basisWidth ?? columnWidths[recipe.size]
    const basisWidth = Math.max(column.width ?? preferredWidth, column.minWidth ?? 0)

    return {
      ...column,
      kind,
      basisWidth,
      fixedWidth: column.width !== undefined || (column.fixedWidth ?? recipe.fixedWidth ?? false),
      align: column.align ?? recipe.align,
      truncate: recipe.truncate,
      contentClass: recipe.contentClass,
      paddingClass: column.paddingClass ?? recipe.paddingClass,
      sticky: column.fixed === false
        ? undefined
        : column.fixed === true
          ? 'left'
          : column.fixed ?? recipe.sticky,
    }
  })

  let leftOffset = 0
  for (const column of resolved) {
    if (column.sticky !== 'left')
      continue
    column.stickyOffset = leftOffset
    leftOffset += column.basisWidth
  }

  let rightOffset = 0
  for (let index = resolved.length - 1; index >= 0; index--) {
    const column = resolved[index]
    if (column.sticky !== 'right')
      continue
    column.stickyOffset = rightOffset
    rightOffset += column.basisWidth
  }

  return resolved
}

export function minimumTableWidth<Row extends TableRow>(columns: ResolvedTableColumn<Row>[]) {
  return columns.reduce((total, column) => total + column.basisWidth, 0)
}

export function cellValue(row: TableRow, key: string) {
  return (row as Record<string, unknown>)[key]
}

function isEmptyCellValue(value: unknown) {
  return value === undefined || value === null || value === ''
}

export function cellDisplayValue<Row extends TableRow>(column: TableColumn<Row>, row: Row) {
  const rawValue = cellValue(row, column.key)
  const value = column.formatter
    ? column.formatter(rawValue, row)
    : rawValue
  return isEmptyCellValue(value)
    ? (column.emptyText ?? '—')
    : value
}

export function columnSortKey<Row extends TableRow>(column: TableColumn<Row>) {
  return typeof column.sortable === 'string'
    ? column.sortable
    : column.key
}
