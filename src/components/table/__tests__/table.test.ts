import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import Scrollbar from '../../scrollbar/Scrollbar.vue'
import { useTableColumns } from '../composables/useTableColumns'
import Table from '../Table.vue'
import TableColumnSettings from '../TableColumnSettings.vue'

const columns = [{ key: 'name', label: 'Name', sortable: true }, { key: 'count', label: 'Count', formatter: (n: unknown) => `${String(n)} calls` }]
const data = [{ id: 'a', name: 'Zoe', count: 3 }, { id: 'b', name: 'Ada', count: 2 }]

it('updates scrollbar visibility when scrollbarAlwaysOn changes', async () => {
  const table = mount(Table, { props: { columns, data, scrollbarAlwaysOn: true } })
  expect(table.getComponent(Scrollbar).props('always')).toBe(true)
  await table.setProps({ scrollbarAlwaysOn: false })
  expect(table.getComponent(Scrollbar).props('always')).toBe(false)
})

it('renders formatted cells, selected rows, scoped headers, slots and expanded content', () => {
  const table = mount(Table, {
    props: { columns, data, rowKey: 'id', selectedRowKeys: ['b'], expandedRowKeys: ['a'] },
    slots: { 'header-name': 'Account', 'name': ({ value }) => h('strong', String(value)), 'expanded': ({ row }) => `Details: ${(row as typeof data[number]).name}` },
  })
  expect(table.get('th').text()).toContain('Account')
  expect(table.findAll('strong').map(cell => cell.text())).toEqual(['Zoe', 'Ada'])
  expect(table.text()).toContain('3 calls')
  expect(table.get('tr[aria-selected=true]').text()).toContain('Ada')
  expect(table.text()).toContain('Details: Zoe')
})

it('emits sort intent without reordering rows and distinguishes loading from empty content', async () => {
  const table = mount(Table, { props: { columns, data, emptyText: 'No accounts' } })
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')).toEqual([[{ key: 'name', direction: 'asc' }]])
  await table.setProps({ sort: { key: 'name', direction: 'asc' } })
  expect(table.get('th').attributes('aria-sort')).toBe('ascending')
  expect(table.get('tbody tr').text()).toContain('Zoe')
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')?.at(-1)).toEqual([{ key: 'name', direction: 'desc' }])
  await table.setProps({ sort: { key: 'name', direction: 'desc' } })
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')?.at(-1)).toEqual([undefined])
  await table.setProps({ data: [], loading: true })
  expect(table.attributes('aria-busy')).toBe('true')
  expect(table.text()).not.toContain('No accounts')
  await table.setProps({ loading: false })
  expect(table.text()).toContain('No accounts')
})

it('keeps fixed columns in place, protects the last visible column and resets overrides', () => {
  const key = 'test-table-columns'
  const preferences = useTableColumns([{ key: 'id', label: 'ID', fixed: 'left' }, ...columns], key)
  preferences.setColumnOrder(['count', 'id', 'count', 'name'])
  expect(preferences.visibleColumns.value.map(c => c.key)).toEqual(['id', 'count', 'name'])
  for (const column of ['id', 'count', 'name'])
    preferences.setColumnVisible(column, false)
  expect(preferences.visibleColumns.value.map(c => c.key)).toEqual(['name'])
  preferences.resetColumns()
  expect(preferences.visibleColumns.value.map(c => c.key)).toEqual(['id', 'name', 'count'])
})

it('lets the user toggle a column and restore defaults from column settings', async () => {
  const options = ['Name', 'Count'].map(key => ({ key, label: key, visible: true, disabled: false, reorderable: true }))
  const settings = mount(TableColumnSettings, { props: { options }, global: { stubs: { teleport: true } } })
  await nextTick()
  await settings.get('button').trigger('click')
  await settings.get('input').setValue(false)
  expect(settings.emitted('change')).toEqual([['Name', false]])
  await settings.get('[role=dialog]').findAll('button').at(-1)!.trigger('click')
  expect(settings.emitted('reset')).toHaveLength(1)
})

it('moves a reorderable column by keyboard and respects the end of the list', async () => {
  const options = ['ID', 'Name', 'Count'].map(key => ({ key, label: key, visible: true, disabled: false, reorderable: key !== 'ID' }))
  const settings = mount(TableColumnSettings, { props: { options }, global: { stubs: { teleport: true } } })
  await nextTick()
  await settings.get('button').trigger('click')
  const handle = settings.get('button[data-column-key="Name"]')
  await handle.trigger('keydown', { key: 'ArrowUp' })
  expect(settings.emitted('reorder')).toBeUndefined()
  await handle.trigger('keydown', { key: 'ArrowDown' })
  expect(settings.emitted('reorder')).toEqual([[['ID', 'Count', 'Name']]])
})

it('restores saved ordering and visibility while keeping the defaults of newly added columns', async () => {
  const key = 'saved-columns'
  const first = useTableColumns(columns, key)
  first.setColumnOrder(['count', 'name'])
  first.setColumnVisible('name', false)
  await nextTick()
  try {
    const restored = useTableColumns([...columns, { key: 'status', label: 'Status' }], key)
    expect(restored.visibleColumns.value.map(column => column.key)).toEqual(['count', 'status'])
    restored.setColumnVisible('name', true)
    expect(restored.visibleColumns.value.map(column => column.key)).toEqual(['count', 'name', 'status'])
    restored.resetColumns()
    await nextTick()
  }
  finally {
    localStorage.removeItem(`codex-proxy:table-columns:${key}`)
    localStorage.removeItem(`codex-proxy:table-column-order:${key}`)
  }
})
