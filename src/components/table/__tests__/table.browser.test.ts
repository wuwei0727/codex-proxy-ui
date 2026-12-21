import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h, nextTick } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import ConfigProvider from '../../config-provider/ConfigProvider.vue'
import Tooltip from '../../tooltip/Tooltip.vue'
import Table from '../Table.vue'
import '../../../styles/index.css'

it('换列动画完成后解除引用，卸载只取消仍在运行的动画', async () => {
  const columns = [
    { key: 'id', width: 120 },
    { key: 'name', width: 120 },
  ]
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns,
      data: [
        { id: 1, name: 'First' },
      ],
    },
  })
  await table.setProps({
    columns: [...columns].reverse(),
  })
  await nextTick()
  const animations = table.get('tbody [data-column-motion]').element.getAnimations()
  expect(animations).toHaveLength(1)
  const finished = animations[0]!
  await new Promise<void>((resolve) => {
    finished.addEventListener('finish', () => resolve(), { once: true })
    finished.finish()
  })
  await table.setProps({ columns })
  await nextTick()
  const active = table.get('tbody [data-column-motion]').element.getAnimations()[0]!
  table.unmount()
  expect(finished.playState).toBe('finished')
  expect(active.playState).toBe('idle')
})

it('普通行和选中行的固定列与滚动列同步过渡背景', async () => {
  applyTheme(document.documentElement, createTheme())
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: [
        { key: 'id', fixed: 'left' },
        { key: 'name' },
      ],
      data: [
        { id: 1, name: 'First' },
        { id: 2, name: 'Second' },
      ],
      selectedRowKeys: [2],
    },
  })
  for (const row of table.findAll('tbody tr')) {
    const cells = row.findAll('td').map(cell => cell.element)
    const transitions = new Set<EventTarget>()
    row.element.addEventListener('transitionrun', (event) => {
      if (event instanceof TransitionEvent && event.propertyName === 'background-color' && event.target)
        transitions.add(event.target)
    })
    await userEvent.hover(cells[1]!)
    await expect.poll(() => cells.every(cell => transitions.has(cell))).toBe(true)
    for (const cell of cells)
      expect(getComputedStyle(cell).transitionDuration).toBe('0.15s')
  }
})

it('keeps fixed cells at the viewport edges while regular cells scroll', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns: [
        {
          key: 'id',
          label: 'ID',
          fixed: 'left',
          width: 70,
        },
        { key: 'description', label: 'Description', width: 500 },
        {
          key: 'action',
          label: 'Action',
          fixed: 'right',
          width: 90,
        },
      ],
      data: [
        { id: 1, description: 'First record', action: 'Open' },
      ],
    },
  })
  const [left, middle, right] = table.findAll('tbody td').map(cell => cell.element)
  const viewport = middle!.closest<HTMLElement>('[tabindex="0"]')!
  const x = (element: Element) => element.getBoundingClientRect().x
  const before = [
    x(left!),
    x(middle!),
    x(right!),
  ]
  viewport.scrollLeft = 120
  await expect.poll(() => x(middle!)).toBeLessThan(before[1]! - 100)
  expect(x(left!)).toBeCloseTo(before[0]!)
  expect(x(right!)).toBeCloseTo(before[2]!)
})

it('全局开启时只提示插槽内溢出的可见文本，跳过控件和禁用列', async () => {
  applyTheme(document.documentElement, createTheme())
  const long = 'Very long model name '.repeat(8).trim()
  const root = mount(ConfigProvider, {
    attachTo: document.body,
    props: {
      table: {
        showOverflowTooltip: true,
        tooltipOptions: { hideAfter: 0 },
      },
    },
    slots: {
      default: () => h(Table, {
        columns: [
          { key: 'model', width: 145, kind: 'custom' },
          { key: 'other', width: 100, showOverflowTooltip: false },
        ],
        data: [
          { id: 1, model: 'raw', other: long },
        ],
      }, {
        model: () => [
          h('span', { class: 'block truncate' }, [
            long,
            h('span', { hidden: true }, 'hidden'),
            // 虚拟触发器只在此处占位，不应把外层省略文本当作可交互元素。
            h(Tooltip, { virtualTriggering: true, content: 'Hidden' }),
          ]),
          h('button', { class: 'block w-full truncate' }, long),
          h('span', { class: 'block truncate' }, 'short'),
        ],
      }),
    },
  })
  const tip = () => document.querySelector('[role=tooltip]')?.textContent?.trim()
  const [name, action, short, other] = root.findAll('tbody .truncate')
  await userEvent.hover(action!.element)
  expect(tip()).toBeUndefined()
  await userEvent.hover(short!.element)
  expect(tip()).toBeUndefined()
  await userEvent.hover(other!.element)
  expect(tip()).toBeUndefined()
  await userEvent.hover(name!.element)
  await expect.poll(tip).toBe(long)
  await root.setProps({
    table: { showOverflowTooltip: false },
  })
  await expect.poll(tip).toBeUndefined()
  await userEvent.hover(short!.element)
  await userEvent.hover(name!.element)
  expect(tip()).toBeUndefined()
})

it('按列覆盖表格开关，展示格式化值，刷新时关闭', async () => {
  const label = 'Formatted '.repeat(16).trim()
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: [
        {
          key: 'name',
          width: 120,
          showOverflowTooltip: { placement: 'bottom' },
          formatter: () => label,
        },
      ],
      data: [
        { id: 1, name: 'raw' },
      ],
      showOverflowTooltip: false,
    },
  })
  const tip = () => document.querySelector('[role=tooltip]')
  await userEvent.hover(table.get('tbody .truncate').element)
  await expect.poll(() => tip()?.textContent?.trim()).toBe(label)
  await table.setProps({ loading: true })
  await expect.poll(tip).toBeNull()
})

it('默认无边框且不启用调宽，按列启用调宽时表头、数据和合计仍对齐', async () => {
  applyTheme(document.documentElement, createTheme())
  const columns = [
    { key: 'selection', type: 'selection' as const, resizable: false },
    { key: 'name', label: 'Name', width: 160 },
    {
      key: 'count',
      label: 'Count',
      kind: 'numeric' as const,
      width: 84,
    },
  ]
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns,
      data: [
        { id: 1, name: 'A', count: 3 },
      ],
      showSummary: true,
    },
  })
  expect(table.find('[role=separator]').exists()).toBe(false)
  await table.setProps({
    columns: columns.map(column => column.key === 'name'
      ? { ...column, resizable: true }
      : column),
  })
  expect(table.findAll('[role=separator]')).toHaveLength(1)
  await table.get('[role=separator]').trigger('keydown', { key: 'ArrowRight' })
  expect(table.emitted('headerDragend')?.[0]?.slice(0, 2)).toEqual([168, 160])
  const cells = table.findAll('th, td').map(cell => cell.element)
  for (const cell of cells) {
    expect(getComputedStyle(cell).borderRightWidth).toBe('0px')
    expect(getComputedStyle(cell).boxShadow).toBe('none')
  }
  for (const row of table.findAll('tr')) {
    expect(row.element.cells[1]!.offsetWidth).toBe(168)
    const end = getComputedStyle(row.element.cells[2]!)
    expect(end.paddingRight).toBe(getComputedStyle(table.get('th:last-child').element).paddingRight)
    expect(end.textAlign).toBe('right')
  }
  await table.setProps({ border: true })
  expect(table.findAll('[role=separator]')).toHaveLength(2)
  for (const cell of cells)
    expect(getComputedStyle(cell).borderRightWidth).toBe('1px')
})

it('弹性列调宽手柄的当前值随容器和相邻列宽度变化', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns: [
        { key: 'name', minWidth: 96, resizable: true },
        { key: 'count', width: 84, resizable: true },
      ],
      data: [
        { id: 1, name: 'A', count: 3 },
      ],
    },
  })
  const [first, last] = table.findAll('[role=separator]')
  const width = () => Number(first!.attributes('aria-valuenow'))
  await expect.poll(width).toBe(276)
  table.element.style.width = '180px'
  await expect.poll(width).toBe(96)
  await first!.trigger('keydown', { key: 'ArrowLeft' })
  expect(table.emitted('headerDragend')).toBeUndefined()
  table.element.style.width = '400px'
  await expect.poll(width).toBe(316)
  await last!.trigger('keydown', { key: 'ArrowRight' })
  await expect.poll(width).toBe(308)
  await first!.trigger('keydown', { key: 'ArrowLeft' })
  expect(width()).toBe(300)
})

it('点击内置复选框只触发选择，取消半选后可直接全选', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      selectOnIndeterminate: false,
      columns: [
        { key: 'selection', type: 'selection' },
        { key: 'name' },
      ],
      data: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
    },
  })
  const header = table.get('thead label').element
  const input = table.get<HTMLInputElement>('thead input').element
  await userEvent.click(table.get('tbody label').element)
  expect(input.indeterminate).toBe(true)
  expect(table.emitted('select')).toHaveLength(1)
  expect(table.emitted('rowClick')).toBeUndefined()
  expect(table.emitted('cellClick')).toBeUndefined()
  await userEvent.click(header)
  expect(input.indeterminate).toBe(false)
  expect(input.checked).toBe(false)
  await userEvent.click(header)
  expect(input.checked).toBe(true)
  expect(table.emitted('update:selectedRowKeys')).toEqual([
    [
      ['a'],
    ],
    [[]],
    [
      ['a', 'b'],
    ],
  ])
  await userEvent.click(table.get('tbody td:last-child').element)
  expect(table.emitted('rowClick')).toHaveLength(1)
  expect(table.emitted('cellClick')).toHaveLength(1)
})

it('键盘可选择行和调整列宽，固定列与相邻列保持连续', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      border: true,
      allowDragLastColumn: false,
      columns: [
        { key: 'checked', type: 'selection', resizable: false },
        {
          key: 'id',
          label: 'ID',
          fixed: true,
          width: 108,
          minWidth: 104,
        },
        {
          key: 'name',
          label: 'Name',
          fixed: true,
          width: 140,
          resizable: true,
        },
      ],
      data: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
    },
  })
  const box = table.get<HTMLInputElement>('tbody input').element
  box.focus()
  await userEvent.keyboard(' ')
  expect(box.checked).toBe(true)
  expect(table.get<HTMLInputElement>('thead input').element.indeterminate).toBe(true)
  expect(table.findAll('[role=separator]')).toHaveLength(1)
  const handle = table.get<HTMLElement>('[role=separator]').element
  handle.focus()
  await userEvent.keyboard('{ArrowLeft}')
  expect(table.emitted('headerDragend')?.[0]?.slice(0, 2)).toEqual([104, 108])
  expect(table.get<HTMLElement>('tbody td:last-child').element.style.left).toBe('152px')
  await userEvent.keyboard('{ArrowRight}')
  expect(table.get<HTMLElement>('tbody td:last-child').element.style.left).toBe('160px')
})

it('键盘定位排序按钮时有清晰的轮廓，回车触发排序', async () => {
  applyTheme(document.documentElement, createTheme())
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: [
        { key: 'name', label: '姓名', sortable: true },
      ],
      data: [
        { name: 'A' },
      ],
    },
  })
  const sort = table.get('th button').element
  await userEvent.keyboard('{Tab}')
  if (document.activeElement !== sort)
    await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(sort)
  expect(getComputedStyle(sort).outlineStyle).toBe('solid')
  await userEvent.keyboard('{Enter}')
  expect(table.emitted('sortChange')).toEqual([
    [
      { key: 'name', direction: 'asc' },
    ],
  ])
})
