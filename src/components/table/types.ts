import type { CSSProperties, VNode } from 'vue'
import type { ComponentSize } from '../../shared/types'
import type { PopoverPlacement } from '../popover/types'

import type TableColumnSettings from './components/TableColumnSettings.vue'
import type Table from './Table.vue'

export type TableRow = object

export type TableColumnKind
  = | 'text'
    | 'identity'
    | 'meta'
    | 'status'
    | 'numeric'
    | 'datetime'
    | 'mono'
    | 'index'
    | 'selection'
    | 'expander'
    | 'actions'
    | 'custom'

export type TableColumnSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'

export type TableColumnAlign = 'left' | 'right' | 'center'
type TableColumnSticky = 'left' | 'right'

export interface TableTooltipOptions {
  placement?: PopoverPlacement
  offset?: number
  showArrow?: boolean
  showAfter?: number
  hideAfter?: number
  enterable?: boolean
  teleported?: boolean
}

export interface TableTooltipConfig {
  showOverflowTooltip?: boolean | TableTooltipOptions
  tooltipOptions?: TableTooltipOptions
}

export interface TableColumn<Row extends TableRow = TableRow> {
  key: string
  label?: string
  kind?: TableColumnKind
  type?: 'default' | 'selection' | 'index'
  size?: TableColumnSize
  fixedWidth?: boolean
  width?: number
  minWidth?: number
  fixed?: boolean | 'left' | 'right'
  align?: TableColumnAlign
  headerAlign?: TableColumnAlign
  paddingClass?: string
  sortable?: boolean | string
  resizable?: boolean
  selectable?: (row: Row, index: number) => boolean
  reserveSelection?: boolean
  /** 列设置中是否允许隐藏；false 时始终保留。 */
  hideable?: boolean
  /** 未保存用户偏好时，列设置使用此默认值。 */
  defaultHidden?: boolean
  showOverflowTooltip?: boolean | TableTooltipOptions
  formatter?: (value: unknown, row: Row) => unknown
  emptyText?: string
}

export interface TableSort {
  key: string
  direction: 'asc' | 'desc'
}

export type TableSortState = Record<string, TableSort['direction']>

export interface TableColumnSort<Row extends TableRow = TableRow> {
  column: TableColumn<Row>
  key: string
  order: TableSort['direction'] | undefined
}

export interface TableColumnOption {
  key: string
  label: string
  visible: boolean
  disabled: boolean
  reorderable: boolean
}

export type TableRowKey = string | number

export interface TableCellContext<Row extends TableRow> {
  row: Row
  rowIndex: number
  column: TableColumn<Row>
  columnIndex: number
}

export interface TableInstance<Row extends TableRow = TableRow> {
  clearSelection: () => void
  getSelectionRows: () => Row[]
  toggleRowSelection: (row: Row, selected?: boolean, ignoreSelectable?: boolean) => void
  toggleAllSelection: () => void
}

export interface TableEmits<Row extends TableRow = TableRow> {
  'update:selectedRowKeys': [keys: TableRowKey[]]
  'selectionChange': [rows: Row[]]
  'select': [rows: Row[], row: Row]
  'selectAll': [rows: Row[]]
  'rowClick': [row: Row, column: TableColumn<Row>, event: MouseEvent]
  'rowDblclick': [row: Row, column: TableColumn<Row>, event: MouseEvent]
  'cellClick': [row: Row, column: TableColumn<Row>, cell: HTMLTableCellElement, event: MouseEvent]
  'cellDblclick': [row: Row, column: TableColumn<Row>, cell: HTMLTableCellElement, event: MouseEvent]
  'headerDragend': [width: number, oldWidth: number, column: TableColumn<Row>, event: PointerEvent | KeyboardEvent]
  'sortChange': [sort: TableSort | undefined]
  'update:sortState': [state: TableSortState]
  'columnSort': [sort: TableColumnSort<Row>]
}

export type TableSlots<Row extends TableRow = TableRow> = NonNullable<Parameters<typeof Table<Row>>[1]>['slots']

export interface TableProps<Row extends TableRow> extends TableTooltipConfig {
  headerAlign?: TableColumnAlign
  resizable?: boolean
  columns: TableColumn<Row>[]
  data: Row[]
  stripe?: boolean
  rowClassName?: string | ((context: { row: Row, rowIndex: number }) => string)
  rowKey?: string | ((row: Row, index: number) => string | number)
  selectedRowKeys?: TableRowKey[]
  selectOnIndeterminate?: boolean
  border?: boolean
  allowDragLastColumn?: boolean
  cellClassName?: string | ((context: TableCellContext<Row>) => string | undefined)
  cellStyle?: CSSProperties | ((context: TableCellContext<Row>) => CSSProperties | undefined)
  spanMethod?: (context: TableCellContext<Row>) => [number, number] | { rowspan: number, colspan: number } | undefined
  showSummary?: boolean
  sumText?: string
  summaryMethod?: (context: { columns: TableColumn<Row>[], data: Row[] }) => Array<string | number | VNode | null | undefined>
  expandedRowKeys?: Array<string | number>
  size?: ComponentSize
  loading?: boolean
  emptyText?: string
  showHeaderWhenEmpty?: boolean
  scrollbarAlwaysOn?: boolean
  sort?: TableSort
  sortState?: TableSortState
}

export interface ResolvedTableColumn<Row extends TableRow = TableRow>
  extends TableColumn<Row> {
  kind: TableColumnKind
  basisWidth: number
  fixedWidth: boolean
  align: TableColumnAlign
  truncate: boolean
  contentClass?: string
  paddingClass?: string
  sticky?: TableColumnSticky
  stickyOffset?: number
}

export type TableColumnSettingsProps = InstanceType<typeof TableColumnSettings>['$props']
export type TableColumnSettingsEmits = InstanceType<typeof TableColumnSettings>['$emit']
export type TableColumnSettingsSlots = InstanceType<typeof TableColumnSettings>['$slots']
export type TableColumnSettingsInstance = InstanceType<typeof TableColumnSettings>
