import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Scrollbar from '../../scrollbar/Scrollbar.vue'
import TableColumnSettings from '../components/TableColumnSettings.vue'
import { useTableColumns } from '../composables/useTableColumns'
import Table from '../Table.vue'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  {
    key: 'count',
    label: 'Count',
    formatter: (n: unknown) => `${String(n)} calls`,
  },
]
const data = [
  { id: 'a', name: 'Zoe', count: 3 },
  { id: 'b', name: 'Ada', count: 2 },
]

it('updates scrollbar visibility when scrollbarAlwaysOn changes', async () => {
  const table = mount(Table, {
    props: { columns, data, scrollbarAlwaysOn: true },
  })
  expect(table.getComponent(Scrollbar).props('always')).toBe(true)
  await table.setProps({ scrollbarAlwaysOn: false })
  expect(table.getComponent(Scrollbar).props('always')).toBe(false)
})

it('只为每行计算一次键，默认单元格不会重复格式化插槽参数', () => {
  const rowKey = vi.fn((row: typeof data[number]) => row.id)
  const formatter = vi.fn((value: unknown) => String(value))
  const table = mount(Table<typeof data[number]>, {
    props: {
      columns: [
        { key: 'name', formatter },
      ],
      rowKey,
      data,
    },
  })
  expect(table.get('tbody').text()).toContain('Zoe')
  expect(formatter).toHaveBeenCalledTimes(data.length)
  expect(rowKey).toHaveBeenCalledTimes(data.length)
})

it('renders formatted cells, selected rows, scoped headers, slots and expanded content', () => {
  const table = mount(Table, {
    attrs: { class: 'accounts' },
    props: {
      columns,
      data,
      rowKey: 'id',
      rowClassName: 'account',
      selectedRowKeys: ['b'],
      expandedRowKeys: ['a'],
    },
    slots: {
      'header-name': 'Account',
      'name': ({ value }) => h('strong', String(value)),
      'expanded': ({ row }) => `Details: ${(row as typeof data[number]).name}`,
    },
  })
  expect(table.get('.z-table.accounts .z-table__header .z-table__header-cell').text()).toContain('Account')
  expect(table.findAll('.z-table__body .z-table__row.account')).toHaveLength(2)
  expect(table.findAll('strong').map(cell => cell.text())).toEqual(['Zoe', 'Ada'])
  expect(table.text()).toContain('3 calls')
  expect(table.get('tr[aria-selected=true].z-table__row.is-selected').text()).toContain('Ada')
  expect(table.get('.z-table__expanded-row .z-table__expanded-content').text()).toContain('Details: Zoe')
})

it('emits sort intent without reordering rows and distinguishes loading from empty content', async () => {
  const table = mount(Table, {
    props: { columns, data, emptyText: 'No accounts' },
  })
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')).toEqual([
    [
      { key: 'name', direction: 'asc' },
    ],
  ])
  await table.setProps({
    sort: { key: 'name', direction: 'asc' },
  })
  expect(table.get('th').attributes('aria-sort')).toBe('ascending')
  expect(table.get('tbody tr').text()).toContain('Zoe')
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')?.at(-1)).toEqual([
    { key: 'name', direction: 'desc' },
  ])
  await table.setProps({
    sort: { key: 'name', direction: 'desc' },
  })
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')?.at(-1)).toEqual([undefined])
  await table.setProps({ data: [], loading: true })
  expect(table.attributes('aria-busy')).toBe('true')
  expect(table.get('.z-table.is-loading .z-table__body').text()).toContain('Zoe')
  expect(table.text()).not.toContain('No accounts')
  await table.setProps({ loading: false })
  expect(table.classes()).not.toContain('is-loading')
  expect(table.get('.z-table.is-empty .z-table__empty').text()).toContain('No accounts')
})

it('按表头点击顺序组合排序，切换方向和取消时只更新当前列', async () => {
  const table = mount(Table, {
    props: {
      columns: [
        columns[0]!,
        { key: 'count', label: 'Count', sortable: 'calls' },
      ],
      data,
      sort: { key: 'name', direction: 'desc' },
      sortState: {},
    },
  })
  const name = table.get('th:first-child')
  const count = table.get('th:last-child')
  expect(table.find('.is-sorted').exists()).toBe(false)
  await count.get('button').trigger('click')
  expect(table.emitted('columnSort')).toEqual([
    [
      {
        column: expect.objectContaining({ key: 'count' }),
        key: 'calls',
        order: 'asc',
      },
    ],
  ])
  expect(table.emitted('update:sortState')).toEqual([
    [
      { calls: 'asc' },
    ],
  ])
  expect(table.find('.is-sorted').exists()).toBe(false)

  await table.setProps({
    sortState: { calls: 'asc' },
  })
  expect(table.find('th button[aria-description]').exists()).toBe(false)
  await name.get('button').trigger('click')
  expect(table.emitted('update:sortState')?.at(-1)).toEqual([
    { calls: 'asc', name: 'asc' },
  ])
  await table.setProps({
    sortState: { calls: 'asc', name: 'asc' },
  })
  expect(count.get('button').text()).toBe('Count')
  expect(name.get('button').text()).toBe('Name')
  expect(count.attributes('aria-sort')).toBe('ascending')
  expect(name.attributes('aria-sort')).toBeUndefined()
  expect(name.get('button').attributes('aria-description')).toBe('Sort priority 2, ascending')

  await count.get('button').trigger('click')
  expect(table.emitted('update:sortState')?.at(-1)).toEqual([
    { calls: 'desc', name: 'asc' },
  ])
  await table.setProps({
    sortState: { calls: 'desc', name: 'asc' },
  })
  expect(count.attributes('aria-sort')).toBe('descending')
  expect(count.get('button').attributes('aria-description')).toBe('Sort priority 1, descending')
  await count.get('button').trigger('click')
  expect(table.emitted('update:sortState')?.at(-1)).toEqual([
    { name: 'asc' },
  ])
  expect(table.emitted('columnSort')?.at(-1)).toEqual([
    {
      column: expect.objectContaining({ key: 'count' }),
      key: 'calls',
      order: undefined,
    },
  ])
  await table.setProps({
    sortState: { name: 'asc' },
  })
  expect(name.attributes('aria-sort')).toBe('ascending')
  expect(table.find('th button[aria-description]').exists()).toBe(false)
  expect(table.emitted('columnSort')).toHaveLength(4)
  expect(table.emitted('update:sortState')).toHaveLength(4)
  expect(table.emitted('sortChange')).toBeUndefined()
  expect(table.get('tbody tr').text()).toContain('Zoe')
})

it('keeps fixed columns in place, protects the last visible column and resets overrides', () => {
  const key = 'test-table-columns'
  const preferences = useTableColumns([
    { key: 'id', label: 'ID', fixed: 'left' },
    ...columns,
  ], key)
  preferences.setColumnOrder(['count', 'id', 'count', 'name'])
  expect(preferences.visibleColumns.value.map(c => c.key)).toEqual(['id', 'count', 'name'])
  for (const column of ['id', 'count', 'name'])
    preferences.setColumnVisible(column, false)
  expect(preferences.visibleColumns.value.map(c => c.key)).toEqual(['name'])
  preferences.resetColumns()
  expect(preferences.visibleColumns.value.map(c => c.key)).toEqual(['id', 'name', 'count'])
})

it('列设置至少保留一个数据列，并能恢复只剩选择、序号和操作的旧偏好', () => {
  const id = 'test-table-data-columns'
  const key = `codex-proxy:table-columns:${id}`
  localStorage.setItem(key, JSON.stringify({ name: false, count: false }))
  const preferences = useTableColumns([
    { key: 'select', type: 'selection' },
    { key: 'index', type: 'index', label: '#' },
    { key: 'other', label: 'Other', defaultHidden: true },
    ...columns,
    { key: 'actions', label: 'Actions', kind: 'actions' },
  ], id)
  const visible = () => preferences.visibleColumns.value.map(column => column.key)
  expect(visible()).toEqual(['select', 'index', 'name', 'actions'])
  expect(preferences.columnOptions.value.find(option => option.key === 'name')?.disabled).toBe(true)
  preferences.setColumnVisible('count', true)
  expect(visible()).toEqual([
    'select',
    'index',
    'name',
    'count',
    'actions',
  ])
  preferences.resetColumns()
  preferences.setColumnVisible('name', false)
  preferences.setColumnVisible('count', false)
  expect(visible()).toEqual(['select', 'index', 'count', 'actions'])
  expect(preferences.columnOptions.value.find(option => option.key === 'count')?.disabled).toBe(true)
  preferences.resetColumns()
})

it('lets the user toggle a column and restore defaults from column settings', async () => {
  const options = ['Name', 'Count'].map(key => ({
    key,
    label: key,
    visible: true,
    disabled: false,
    reorderable: true,
  }))
  const settings = mount(TableColumnSettings, {
    props: { options },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  await settings.get('.z-table-column-settings__trigger').trigger('click')
  expect(settings.classes()).toContain('is-open')
  await settings.get('.z-table-column-settings__panel .z-table-column-settings__item.is-checked input').setValue(false)
  expect(settings.emitted('change')).toEqual([
    ['Name', false],
  ])
  await settings.get('[role=dialog] .z-table-column-settings__reset').trigger('click')
  expect(settings.emitted('reset')).toHaveLength(1)
})

it('moves a reorderable column by keyboard and respects the end of the list', async () => {
  const options = ['Name', 'ID', 'Count'].map(key => ({
    key,
    label: key,
    visible: true,
    disabled: false,
    reorderable: key !== 'ID',
  }))
  const settings = mount(TableColumnSettings, {
    props: { options },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  await settings.get('button').trigger('click')
  const handle = settings.get('button[data-column-key="Name"]')
  await handle.trigger('keydown', { key: 'ArrowUp' })
  expect(settings.emitted('reorder')).toBeUndefined()
  await handle.trigger('keydown', { key: 'ArrowDown' })
  expect(settings.emitted('reorder')).toEqual([
    [
      ['Count', 'ID', 'Name'],
    ],
  ])
})

it('restores saved ordering and visibility while keeping the defaults of newly added columns', async () => {
  const key = 'saved-columns'
  const first = useTableColumns(columns, key)
  first.setColumnOrder(['count', 'name'])
  first.setColumnVisible('name', false)
  await nextTick()
  try {
    const restored = useTableColumns([
      ...columns,
      { key: 'status', label: 'Status' },
    ], key)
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

it('表头选择只影响本页可选行，跨页保留选中记录并更新行内容', async () => {
  const page2 = [
    { id: 'c', name: 'Tom', count: 4 },
  ]
  const table = mount(Table, {
    props: {
      columns: [
        {
          key: 'selection',
          type: 'selection',
          reserveSelection: true,
          selectable: (_row: object, index: number) => index !== 1,
        },
        ...columns,
      ],
      data,
    },
  })
  const header = () => table.get<HTMLInputElement>('thead input')
  expect(table.findAll<HTMLInputElement>('tbody input')[1]!.element.disabled).toBe(true)
  await header().setValue(true)
  expect(table.emitted('selectAll')).toEqual([
    [
      [data[0]],
    ],
  ])
  await table.setProps({ data: [], loading: true })
  expect(header().element.disabled).toBe(true)
  expect(header().element.checked).toBe(true)
  expect(table.vm.getSelectionRows()).toEqual([data[0]])
  await table.setProps({ data: page2, loading: false })
  expect(header().element.checked).toBe(false)
  await table.get('tbody input').setValue(true)
  expect(table.emitted('update:selectedRowKeys')?.at(-1)).toEqual([
    ['a', 'c'],
  ])
  expect(table.emitted('select')?.at(-1)).toEqual([
    [data[0], page2[0]],
    page2[0],
  ])
  const updated = { ...data[0]!, name: 'new' }
  await table.setProps({
    data: [updated],
  })
  expect(table.vm.getSelectionRows()).toEqual([updated, page2[0]])
  await header().setValue(false)
  expect(table.vm.getSelectionRows()).toEqual(page2)
  table.vm.clearSelection()
  expect(table.emitted('selectionChange')?.at(-1)).toEqual([[]])
})

it('受控选择按外部行键显示，半选支持取消本页并保留其他页的键', async () => {
  const table = mount(Table, {
    props: {
      columns: [
        { key: 'selection', type: 'selection', reserveSelection: true },
      ],
      data,
      selectedRowKeys: ['a', 'c'],
      selectOnIndeterminate: false,
    },
  })
  expect(table.get<HTMLInputElement>('thead input').element.indeterminate).toBe(true)
  await table.get('thead input').setValue(true)
  expect(table.emitted('update:selectedRowKeys')).toEqual([
    [
      ['c'],
    ],
  ])
  await table.setProps({
    selectedRowKeys: ['c'],
  })
  expect(table.find('tr[aria-selected=true]').exists()).toBe(false)
  table.vm.toggleAllSelection()
  expect(table.emitted('update:selectedRowKeys')?.at(-1)).toEqual([
    ['c', 'a', 'b'],
  ])
})

it('实例选择按行键匹配，可遵从禁选条件，普通选择随离页清除', async () => {
  const table = mount(Table, {
    props: {
      columns: [
        {
          key: 'select',
          type: 'selection',
          selectable: () => false,
        },
      ],
      data,
    },
  })
  expect(table.get<HTMLInputElement>('thead input').element.disabled).toBe(true)
  table.vm.toggleRowSelection(data[0]!, true, false)
  expect(table.vm.getSelectionRows()).toEqual([])
  table.vm.toggleRowSelection({ ...data[0]! }, true)
  expect(table.vm.getSelectionRows()).toEqual([data[0]])
  expect(table.emitted('select')).toBeUndefined()
  await table.setProps({ data: [], loading: true })
  expect(table.vm.getSelectionRows()).toEqual([data[0]])
  await table.setProps({
    data: data.slice(1),
    loading: false,
  })
  expect(table.vm.getSelectionRows()).toEqual([])
})

it('合并单元格同时保留列定位、样式、行与单元格事件和数值合计', async () => {
  const table = mount(Table, {
    props: {
      columns,
      data: [
        { id: 1, name: 'A', count: 0.1 },
        { id: 2, name: 'A', count: 0.2 },
      ],
      cellClassName: ({ columnIndex }) => columnIndex === 1
        ? 'value'
        : '',
      cellStyle: ({ rowIndex }) => rowIndex === 1
        ? { fontWeight: '700' }
        : undefined,
      spanMethod: ({ rowIndex, columnIndex }) => columnIndex === 0
        ? rowIndex === 0
          ? [2, 1]
          : { rowspan: 0, colspan: 0 }
        : undefined,
      showSummary: true,
    },
  })
  expect(table.get('tbody td').attributes('rowspan')).toBe('2')
  const row = table.findAll('tbody tr')[1]!
  expect(row.findAll('td')).toHaveLength(1)
  const cell = row.get<HTMLTableCellElement>('td.z-table__cell.value')
  expect(cell.element.style.fontWeight).toBe('700')
  await cell.trigger('click')
  await cell.trigger('dblclick')
  for (const event of ['cellClick', 'cellDblclick'])
    expect(table.emitted(event)?.[0]?.[2]).toBe(cell.element)
  for (const event of ['rowClick', 'rowDblclick']) {
    expect(table.emitted(event)?.[0]?.slice(0, 2)).toMatchObject([
      { id: 2 },
      { key: 'count' },
    ])
  }
  expect(table.findAll('tfoot td').map(cell => cell.text())).toEqual(['Sum', '0.3'])
  await table.setProps({
    summaryMethod: ({ data }) => ['Count', data.length],
  })
  expect(table.findAll('tfoot td').map(cell => cell.text())).toEqual(['Count', '2'])
  await table.setProps({
    summaryMethod: () => [
      h('strong', 'Total'),
      0,
    ],
  })
  expect(table.get('tfoot strong').text()).toBe('Total')
  expect(table.get('tfoot td:last-child').text()).toBe('0')
  await table.setProps({ data: [], showHeaderWhenEmpty: true })
  expect(table.find('thead').exists()).toBe(true)
  expect(table.find('tfoot').exists()).toBe(false)
})
