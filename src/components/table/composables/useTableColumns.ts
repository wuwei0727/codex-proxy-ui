import type { MaybeRefOrGetter } from 'vue'
import type { TableColumn, TableColumnOption, TableRow } from '../types'
import { useStorage } from '@vueuse/core'
import { computed, toValue } from 'vue'
import { createColumnRuler } from '../context'
import { resolveColumns } from '../utils/columns'

function readEntries(value: string): [string, unknown][] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed))
      return Object.entries(parsed)
  }
  catch {
    // 损坏的本地偏好回退到列定义，不影响表格展示。
  }
  return []
}

function readVisibility(value: string) {
  return Object.fromEntries(readEntries(value).filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'))
}

function readWidths(value: string) {
  const widths = new Map<string, number>()
  for (const [key, width] of readEntries(value)) {
    if (typeof width === 'number' && Number.isSafeInteger(width) && width > 0)
      widths.set(key, width)
  }
  return widths
}

function readOrder(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed)) {
      return [
        ...new Set(parsed.filter((key): key is string => typeof key === 'string')),
      ]
    }
  }
  catch {
    // 顺序偏好损坏时回退到列定义，保留独立存储的显隐偏好。
  }
  return []
}

export function useTableColumns<Row extends TableRow>(
  source: MaybeRefOrGetter<TableColumn<Row>[]>,
  tableId: string,
) {
  // 只保存用户覆盖；新增列继续使用自身默认值，不继承旧列表的隐藏状态。
  const overrides = useStorage<Record<string, boolean>>(
    `codex-proxy:table-columns:${tableId}`,
    {},
    undefined,
    {
      shallow: true,
      writeDefaults: false,
      serializer: { read: readVisibility, write: JSON.stringify },
    },
  )
  const order = useStorage<string[]>(
    `codex-proxy:table-column-order:${tableId}`,
    [],
    undefined,
    {
      shallow: true,
      writeDefaults: false,
      serializer: { read: readOrder, write: JSON.stringify },
    },
  )

  const widths = useStorage(
    `codex-proxy:table-column-widths:${tableId}`,
    new Map<string, number>(),
    undefined,
    {
      shallow: true,
      writeDefaults: false,
      serializer: {
        read: readWidths,
        write: value => JSON.stringify(Object.fromEntries(value)),
      },
    },
  )
  const withRuler = createColumnRuler(widths)
  const orderedColumns = computed(() => {
    const columns = resolveColumns(toValue(source))
    const ranks = new Map(order.value.map((key, index) => [key, index]))
    const movable = columns.filter(column => column.label && !column.sticky)
      .sort((a, b) => (ranks.get(a.key) ?? Number.MAX_SAFE_INTEGER) - (ranks.get(b.key) ?? Number.MAX_SAFE_INTEGER))

    // 固定列保留原位；新增列沿用定义顺序，接在用户已排序的普通列之后。
    let index = 0
    return columns.map(column => column.label && !column.sticky
      ? movable[index++]!
      : column)
  })

  const columnStates = computed(() => {
    const states = orderedColumns.value.map((column) => {
      const override = overrides.value[column.key]
      return {
        column,
        disabled: column.hideable === false,
        dataColumn: ![
          'selection',
          'expander',
          'actions',
          'index',
        ].includes(column.kind),
        visible: column.hideable === false || (typeof override === 'boolean'
          ? override
          : !column.defaultHidden),
      }
    })
    // 选择、序号和操作列不能代替数据。旧偏好隐藏全部数据时优先恢复默认可见列。
    const data = states.filter(state => state.dataColumn)
    const candidates = data.length ? data : states
    const visible = candidates.filter(state => state.visible)
    const required = visible[0] ?? candidates.find(state => !state.column.defaultHidden) ?? candidates[0]
    if (required && visible.length <= 1) {
      required.visible = true
      required.disabled = true
    }
    return states
  })
  const visibleColumns = computed(() => columnStates.value.filter(state => state.visible).map(state => withRuler({ ...state.column })))
  const columnOptions = computed<TableColumnOption[]>(() => columnStates.value
    .filter(({ column }) => column.label && column.kind !== 'selection')
    .map(({ column, visible, disabled }) => withRuler({
      key: column.key,
      label: column.label!,
      visible,
      disabled,
      reorderable: !column.sticky,
    })))

  function setColumnVisible(key: string, visible: boolean) {
    const option = columnOptions.value.find(option => option.key === key)
    if (!option || option.disabled)
      return

    const next = { ...overrides.value }
    // 一并保留从旧偏好恢复的列，避免勾选另一列时它又消失。
    for (const state of columnStates.value) {
      const column = state.column
      if (column.hideable === false)
        continue
      const show = column.key === key
        ? visible
        : state.visible
      if (show === !column.defaultHidden)
        delete next[column.key]
      else next[column.key] = show
    }
    overrides.value = next
  }

  function setColumnOrder(keys: string[]) {
    const movable = new Set(columnOptions.value.filter(option => option.reorderable).map(option => option.key))
    order.value = [
      ...new Set(keys.filter(key => movable.has(key))),
    ]
  }

  function resetColumns() {
    overrides.value = {}
    order.value = []
    widths.value = new Map()
  }

  return {
    visibleColumns,
    columnOptions,
    setColumnVisible,
    setColumnOrder,
    resetColumns,
  }
}
