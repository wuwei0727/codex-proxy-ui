import type { TableProps, TableRowKey } from '../types'
import { computed, shallowRef, watch } from 'vue'

export function useTableSelection<Row extends object>(
  props: TableProps<Row>,
  rowKey: (row: Row, index: number) => TableRowKey,
  onChange: (keys: TableRowKey[], rows: Row[]) => void,
  onSelect: (rows: Row[], row?: Row) => void,
) {
  const column = computed(() => props.columns.find(column => column.type === 'selection' || column.kind === 'selection'))
  const localKeys = shallowRef<TableRowKey[]>([])
  const selected = computed(() => new Set(props.selectedRowKeys ?? localKeys.value))
  const page = computed(() => new Map(props.data.map((row, index) => [
    rowKey(row, index),
    row,
  ])))
  const selectable = (row: Row, index: number) => column.value?.selectable?.(row, index) ?? true
  const eligible = computed(() => props.data.flatMap((row, index) => selectable(row, index)
    ? [
        rowKey(row, index),
      ]
    : []))
  const count = computed(() => eligible.value.filter(key => selected.value.has(key)).length)
  const allSelected = computed(() => count.value > 0 && count.value === eligible.value.length)
  const indeterminate = computed(() => count.value > 0 && !allSelected.value)
  const allDisabled = computed(() => props.loading || !eligible.value.length)
  const isRowSelected = (row: Row, index: number) => selected.value.has(rowKey(row, index))
  const isRowDisabled = (row: Row, index: number) => props.loading || !selectable(row, index)

  // 只缓存有选中键的行。跨页时，优先使用当前页最新记录。
  const reserved = new Map<TableRowKey, Row>()
  function rowsFor(keys: Set<TableRowKey>) {
    const rows: Row[] = []
    for (const key of keys) {
      const row = page.value.get(key) ?? reserved.get(key)
      if (row)
        rows.push(row)
    }
    return rows
  }

  function update(keys: Set<TableRowKey>) {
    const next = [...keys]
    if (props.selectedRowKeys === undefined)
      localKeys.value = next
    const rows = rowsFor(keys)
    onChange(next, rows)
    return rows
  }

  watch([
    page,
    selected,
    () => column.value?.reserveSelection,
    () => props.loading,
  ], () => {
    if (column.value?.reserveSelection) {
      for (const key of reserved.keys()) {
        if (!selected.value.has(key))
          reserved.delete(key)
      }
      for (const [key, row] of page.value) {
        if (selected.value.has(key))
          reserved.set(key, row)
      }
    }
    else {
      reserved.clear()
      if (column.value && !props.loading) {
        const valid = new Set([...selected.value].filter(key => page.value.has(key)))
        if (valid.size !== selected.value.size)
          update(valid)
      }
    }
  }, { immediate: true })

  function changeRow(row: Row, index: number, checked: boolean, user: boolean, ignoreSelectable = false) {
    if (index < 0 || props.loading || (!ignoreSelectable && !selectable(row, index)))
      return
    const key = rowKey(row, index)
    if (checked === selected.value.has(key))
      return
    const next = new Set(selected.value)
    if (checked)
      next.add(key)
    else next.delete(key)
    const rows = update(next)
    if (user)
      onSelect(rows, row)
  }

  function toggleAllSelection() {
    if (allDisabled.value)
      return
    const clear = allSelected.value || (indeterminate.value && props.selectOnIndeterminate === false)
    const next = new Set(selected.value)
    for (const key of eligible.value) {
      if (clear)
        next.delete(key)
      else next.add(key)
    }
    onSelect(update(next))
  }

  function toggleRowSelection(row: Row, checked?: boolean, ignoreSelectable = true) {
    const key = rowKey(row, props.data.indexOf(row))
    const index = props.data.findIndex((item, i) => rowKey(item, i) === key)
    const current = props.data[index]
    if (current)
      changeRow(current, index, checked ?? !selected.value.has(key), false, ignoreSelectable)
  }

  function clearSelection() {
    if (selected.value.size)
      update(new Set())
  }

  return {
    allSelected,
    indeterminate,
    allDisabled,
    isRowSelected,
    isRowDisabled,
    changeRow,
    methods: {
      clearSelection,
      getSelectionRows: () => rowsFor(selected.value),
      toggleAllSelection,
      toggleRowSelection,
    },
  }
}
