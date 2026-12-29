import { DOMWrapper, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h, nextTick, shallowReactive } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import ConfigProvider from '../../config-provider/ConfigProvider.vue'
import Tooltip from '../../tooltip/Tooltip.vue'
import TableColumnSettings from '../components/TableColumnSettings.vue'
import { useTableColumns } from '../composables/useTableColumns'
import Table from '../Table.vue'
import '../../../styles/index.css'

it('原地切换展开行时只渲染新增的详情，保留其他行的内容', async () => {
  const expandedRowKeys = shallowReactive<number[]>([])
  const name = vi.fn(({ row }) => row.name)
  const expanded = vi.fn(({ row }) => h('div', row.name))
  const table = mount(Table, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
    props: {
      columns: [
        { key: 'name' },
      ],
      data: [
        { id: 1, name: 'First' },
        { id: 2, name: 'Second' },
      ],
      expandedRowKeys,
    },
    slots: { name, expanded },
  })
  await nextTick()
  expect(expanded).not.toHaveBeenCalled()
  name.mockClear()
  expandedRowKeys.push(1)
  await nextTick()
  const first = table.get('[data-expanded-content]').element
  expandedRowKeys.push(2)
  await nextTick()
  expect(table.findAll('[data-expanded-content]').map(panel => panel.text())).toEqual(['First', 'Second'])
  expandedRowKeys.pop()
  await expect.poll(() => table.findAll('[data-expanded-content]')).toHaveLength(1)
  expect(table.get('[data-expanded-content]').element).toBe(first)
  expect(expanded).toHaveBeenCalledTimes(2)
  expect(name).not.toHaveBeenCalled()
})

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
    global: {
      stubs: { transition: false },
    },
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
      expandedRowKeys: [1],
    },
    slots: {
      expanded: () => h('div', 'Details'),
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
  const details = table.get('.z-table__expanded-content').element
  expect(x(details)).toBeCloseTo(x(viewport))
  expect(details.getBoundingClientRect().width).toBeCloseTo(viewport.clientWidth)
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

it('默认关闭调宽，开启底色分格后表头、数据和合计保持对齐', async () => {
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
  expect(getComputedStyle(table.get('th:last-child').element).textAlign).toBe('center')
  await table.setProps({
    headerAlign: 'right',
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
  const body = getComputedStyle(table.get('tbody td:nth-child(2)').element)
  const plain = body.backgroundColor
  await table.setProps({ border: true })
  expect(table.findAll('[role=separator]')).toHaveLength(2)
  expect(table.get('table').element.getBoundingClientRect().width).toBe(48 + 168 + 84)
  for (const row of table.findAll('tr'))
    expect(row.element.cells[1]!.offsetWidth).toBe(168)
  for (const cell of table.findAll('thead th, tfoot td')) {
    const style = getComputedStyle(cell.element)
    expect(style.borderWidth).toBe('0px')
  }
  for (const cell of table.findAll('tr > :first-child, tbody td'))
    expect(getComputedStyle(cell.element).borderTopLeftRadius).not.toBe('0px')
  expect(body.backgroundClip).toBe('padding-box')
  expect(body.borderRightWidth).toBe(body.borderBottomWidth)
  expect(Number.parseFloat(body.borderRightWidth)).toBeGreaterThan(0)
  expect(body.borderColor).toBe('rgba(0, 0, 0, 0)')
  const fixed = getComputedStyle(table.get('tbody td:first-child').element)
  expect(fixed.borderColor).toBe(plain)
  await expect.poll(() => body.backgroundColor).not.toBe(plain)
  expect(fixed.backgroundColor).toBe(body.backgroundColor)
})

it('合计与最后一行或展开内容之间保留完整行距，底色分格保持首尾圆角', async () => {
  applyTheme(document.documentElement, createTheme())
  const table = mount(Table, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
    props: {
      columns: [
        { key: 'name', label: '任务' },
      ],
      data: [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
      ],
      showSummary: true,
    },
    slots: {
      expanded: () => '详情',
    },
  })
  const bottom = (selector: string) => getComputedStyle(table.get(selector).element).borderBottomWidth
  const last = 'tbody tr:last-child td'
  expect(bottom('tbody tr:first-child td')).toBe('3px')
  expect(bottom(last)).toBe('6px')
  await table.setProps({ showSummary: false })
  expect(bottom(last)).toBe('3px')
  await table.setProps({ size: 'small', showSummary: true })
  expect(bottom(last)).toBe('4px')
  await table.setProps({
    expandedRowKeys: [2],
  })
  expect(bottom('.z-table__expanded-panel')).toBe('4px')
  expect(bottom('tbody tr:nth-child(2) td')).toBe('2px')
  await table.setProps({ border: true })
  const rect = (selector: string) => table.get(selector).element.getBoundingClientRect()
  expect(rect('tbody tr').top - rect('thead').bottom).toBe(4)
  expect(rect('tfoot').top - rect(last).bottom).toBe(4)
  expect(bottom('.z-table__expanded-panel')).toBe(bottom('tbody tr:first-child td'))
  await table.setProps({ expandedRowKeys: [], size: 'default' })
  await expect.poll(() => table.find('.z-table__expanded-panel').exists()).toBe(false)
  expect(rect('tfoot').top - rect(last).bottom).toBe(6)
  expect(bottom(last)).toBe(bottom('tbody tr:first-child td'))
})

it('拖动列名停在底部按钮区或标题区时持续滚动列表，移回中间和松手即停', async () => {
  const settings = mount(TableColumnSettings, {
    attachTo: document.body,
    props: {
      options: Array.from({ length: 24 }, (_, index) => ({
        key: String(index),
        label: `Column ${index}`,
        visible: true,
        disabled: false,
        reorderable: true,
      })),
    },
  })
  await nextTick()
  await settings.get('.z-table-column-settings__trigger').trigger('click')
  const panel = new DOMWrapper(document.body).get('.z-table-column-settings__panel')
  const grip = panel.get('[data-column-handle]').element
  const item = panel.get('[role=listitem]').element
  const wrap = panel.get('.z-scrollbar__wrap').element
  await expect.poll(() => getComputedStyle(grip).cursor).toBe('grab')
  const { left, width, top, bottom } = wrap.getBoundingClientRect()
  const point = { bubbles: true, cancelable: true, clientX: left + width / 2 }
  const dragTo = (target: Element, clientY: number) => {
    target.dispatchEvent(new DragEvent('dragenter', { ...point, clientY }))
  }
  grip.dispatchEvent(new PointerEvent('pointerdown', { ...point, pointerType: 'mouse', clientY: top + 20 }))
  item.dispatchEvent(new DragEvent('dragstart', {
    ...point,
    dataTransfer: new DataTransfer(),
  }))
  await expect.poll(() => item.classList.contains('opacity-40')).toBe(true)
  const pageTop = window.scrollY
  dragTo(panel.get('.z-table-column-settings__reset').element, bottom + 20)
  await expect.poll(() => wrap.scrollTop).toBeGreaterThan(90)
  const scrolled = wrap.scrollTop
  dragTo(wrap, (top + bottom) / 2)
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  expect(wrap.scrollTop).toBe(scrolled)
  dragTo(panel.get('.z-table-column-settings__header').element, top - 20)
  await expect.poll(() => wrap.scrollTop).toBeLessThan(scrolled)
  item.dispatchEvent(new DragEvent('dragend', point))
  const stopped = wrap.scrollTop
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  expect(wrap.scrollTop).toBe(stopped)
  expect(window.scrollY).toBe(pageTop)
  settings.unmount()
})

it('标尺不撑高表格，只在完成后保存手动列宽，Esc 撤销本次调整', async ({ onTestFinished }) => {
  const storageKey = 'codex-proxy:table-column-widths:ruler-test'
  onTestFinished(() => localStorage.removeItem(storageKey))
  const { visibleColumns, columnOptions } = useTableColumns([
    {
      key: 'id',
      label: 'ID',
      width: 100,
      resizable: true,
      sortable: true,
    },
    {
      key: 'name',
      label: 'Name',
      minWidth: 100,
      resizable: true,
    },
    {
      key: 'actions',
      label: 'Actions',
      kind: 'actions',
      width: 72,
    },
  ], 'ruler-test')
  const settings = mount(TableColumnSettings, {
    attachTo: document.body,
    props: { options: columnOptions.value },
    global: {
      stubs: { teleport: true },
    },
  })
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 400px' },
    props: {
      columns: visibleColumns.value.map(column => ({ ...column })),
      data: [
        { id: 1, name: 'A' },
      ],
      showSummary: true,
    },
  })
  const trigger = () => settings.get('.z-table-column-settings__trigger')
  const widths = () => table.findAll('th').map(cell => cell.element.offsetWidth)
  const enter = async () => {
    await trigger().trigger('click')
    expect(settings.findAll('[role=listitem] [role=img]')).toHaveLength(1)
    expect(settings.get('[data-column-key=actions] [role=img]').attributes('aria-label')).toBe('Fixed column position')
    await settings.get('.z-table-column-settings__resize').trigger('click')
    await nextTick()
    const handles = table.findAll('.z-table__ruler [role=separator]')
    expect(handles).toHaveLength(2)
    expect(document.activeElement).toBe(handles[0]!.element)
    return handles
  }
  expect(table.find('[role=separator]').exists()).toBe(false)
  await table.get('th button').trigger('click')
  expect(table.emitted('sortChange')).toHaveLength(1)
  const height = table.element.getBoundingClientRect().height
  const sumBottom = () => table.get('.z-table__footer-cell').element.getBoundingClientRect().bottom
  const originalBottom = sumBottom()
  await enter()
  expect(table.findAll('tfoot tr')).toHaveLength(2)
  expect(table.element.getBoundingClientRect().height).toBe(height)
  const ruler = table.get('.z-table__ruler').element.getBoundingClientRect()
  expect(ruler.top).toBe(sumBottom())
  expect(ruler.bottom).toBe(originalBottom)
  expect(table.find('[title]').exists()).toBe(false)
  expect(trigger().attributes('title')).toBeUndefined()
  expect(table.findAll('.z-table__ruler-value').map(cell => Number.parseInt(cell.text()))).toEqual(widths())
  await userEvent.keyboard('{ArrowRight}')
  expect(widths()).toEqual([108, 220, 72])
  expect(localStorage.getItem(storageKey)).toBeNull()
  await trigger().trigger('click')
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual({ id: 108 })
  expect(table.find('[role=separator]').exists()).toBe(false)
  await table.get('th').trigger('dblclick')
  expect(widths()).toEqual([108, 220, 72])
  const handles = await enter()
  await userEvent.dblClick(handles[0]!.element)
  await expect.poll(widths).toEqual([100, 228, 72])
  await handles[1]!.trigger('keydown', { key: 'ArrowRight' })
  await handles[0]!.trigger('keydown', { key: 'ArrowRight' })
  expect(widths()[1]).toBe(236)
  await userEvent.keyboard('{Escape}')
  await expect.poll(widths).toEqual([108, 220, 72])
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual({ id: 108 })
  expect(table.findAll('tfoot tr')).toHaveLength(1)
  expect(document.activeElement).toBe(trigger().element)
  expect(table.emitted('sortChange')).toHaveLength(1)
  await enter()
  await userEvent.keyboard('{Enter}')
  await trigger().trigger('click')
  expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual({})
  settings.unmount()
  table.unmount()
})

it('列宽按表格和列标识恢复，显隐和换序不丢失，恢复默认一并清空', async ({ onTestFinished }) => {
  const id = 'width-prefs'
  const key = `codex-proxy:table-column-widths:${id}`
  onTestFinished(() => {
    localStorage.removeItem(key)
    localStorage.removeItem(`codex-proxy:table-columns:${id}`)
    localStorage.removeItem(`codex-proxy:table-column-order:${id}`)
  })
  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: 80,
      resizable: true,
    },
    {
      key: 'name',
      label: 'Name',
      width: 160,
      minWidth: 100,
      resizable: true,
    },
    {
      key: 'count',
      label: 'Count',
      width: 90,
      resizable: true,
    },
    {
      key: 'fixed',
      label: 'Fixed',
      width: 72,
      resizable: false,
    },
  ]
  localStorage.setItem(key, JSON.stringify({
    id: 112,
    name: 32,
    count: '90px',
    fixed: 150,
  }))
  const prefs = useTableColumns(columns, id)
  const other = useTableColumns(columns, 'other-width-prefs')
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: prefs.visibleColumns.value,
      data: [
        { id: 1, name: 'A' },
      ],
    },
  })
  const widths = () => table.findAll('th').map(cell => cell.element.offsetWidth)
  expect(widths()).toEqual([112, 100, 90, 72])
  await table.setProps({ columns: other.visibleColumns.value })
  expect(widths()).toEqual([80, 160, 90, 72])
  prefs.setColumnOrder(['count', 'name', 'id'])
  prefs.setColumnVisible('name', false)
  await table.setProps({ columns: prefs.visibleColumns.value })
  await expect.poll(widths).toEqual([90, 112, 72])
  prefs.setColumnVisible('name', true)
  await table.setProps({ columns: prefs.visibleColumns.value })
  await expect.poll(widths).toEqual([90, 100, 112, 72])
  await table.findAll('[role=separator]')[2]!.trigger('keydown', { key: 'ArrowRight' })
  expect(widths()).toEqual([90, 100, 120, 72])
  // 仅宽度偏好更新时，之前拖动临时锁定的左侧列也应释放。
  prefs.resetColumns()
  await expect.poll(widths).toEqual([90, 160, 80, 72])
  await table.setProps({ columns: prefs.visibleColumns.value })
  await expect.poll(widths).toEqual([80, 160, 90, 72])
  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({})
  table.unmount()
})

it('纵向滚动条避开末列刻度，退出标尺后恢复原来的高度', async () => {
  const { visibleColumns, columnOptions } = useTableColumns([
    { key: 'name', label: 'Name', minWidth: 100 },
    {
      key: 'time',
      label: 'Time',
      width: 128,
      resizable: true,
    },
  ], 'ruler-scrollbar-test')
  const settings = mount(TableColumnSettings, {
    attachTo: document.body,
    props: { options: columnOptions.value },
    global: {
      stubs: { teleport: true },
    },
  })
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 400px; height: 200px' },
    props: {
      columns: visibleColumns.value,
      data: Array.from({ length: 10 }, (_, id) => ({ id, name: 'A' })),
      scrollbarAlwaysOn: true,
    },
  })
  const track = () => table.get('.z-scrollbar__track--vertical')
  await expect.poll(() => track().isVisible()).toBe(true)
  const height = track().element.getBoundingClientRect().height
  await settings.get('.z-table-column-settings__trigger').trigger('click')
  await settings.get('.z-table-column-settings__resize').trigger('click')
  await nextTick()
  const handle = table.get('.z-table__ruler [role=separator]').element
  const rect = handle.getBoundingClientRect()
  expect(track().element.getBoundingClientRect().bottom).toBeLessThanOrEqual(rect.top)
  expect(document.elementFromPoint(rect.right - 4, rect.top + rect.height / 2)).toBe(handle)
  const time = table.get<HTMLElement>('th:last-child').element
  await userEvent.keyboard('{ArrowRight}')
  expect(time.offsetWidth).toBe(136)
  await userEvent.keyboard('{Escape}')
  expect(track().element.getBoundingClientRect().height).toBe(height)
  expect(time.offsetWidth).toBe(128)
  settings.unmount()
  table.unmount()
})

it('悬停时只标出当前列的两端，移到调宽手柄时加深右端，离开表头后收起', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: [
        { key: 'id', width: 100, resizable: true },
        {
          key: 'name',
          label: '名称',
          width: 100,
          sortable: true,
          resizable: true,
        },
      ],
      data: [
        { id: 1, name: 'A' },
      ],
    },
  })
  const headers = table.findAll('th')
  const hints = () => headers.map(header => [
    Number(getComputedStyle(header.element, '::before').opacity),
    Number(getComputedStyle(header.get('[role=separator]').element, '::after').opacity),
  ])
  await userEvent.hover(table.get('th button').element)
  await expect.poll(hints).toEqual([
    [0, 0],
    [0.5, 0.5],
  ])
  await userEvent.hover(table.get('th:last-child [role=separator]').element)
  await expect.poll(hints).toEqual([
    [0, 0],
    [0.5, 1],
  ])
  await userEvent.hover(table.get('tbody td').element)
  await expect.poll(hints).toEqual([
    [0, 0],
    [0, 0],
  ])
})

it('拖动时只移动参考线，取消保留原宽，松手后各行同步过渡至列宽下限', async () => {
  applyTheme(document.documentElement, createTheme())
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 400px; height: 240px' },
    props: {
      columns: [
        { key: 'cost', kind: 'numeric', size: 'md' },
        {
          key: 'latency',
          kind: 'numeric',
          size: 'xl',
          minWidth: 96,
          resizable: true,
        },
        { key: 'speed', kind: 'numeric', minWidth: 104 },
      ],
      data: [
        { id: 1, cost: 5 },
      ],
    },
    slots: {
      latency: () => h('div', { style: 'display: flex; justify-content: flex-end' }, [
        h('span', { style: 'flex: none; width: 150px' }, 'TTFT 486 ms'),
      ]),
    },
  })
  const handle = table.get<HTMLElement>('[role=separator]').element
  const header = table.get<HTMLTableCellElement>('th:nth-child(2)').element
  const guide = table.get<HTMLElement>('.z-table__resize-guide').element
  const cell = table.get<HTMLTableCellElement>('td:nth-child(2)').element
  const edge = header.getBoundingClientRect().right
  const y = header.getBoundingClientRect().top + header.offsetHeight / 2
  for (const x of [edge - 4, edge, edge + 4])
    expect(document.elementFromPoint(x, y)).toBe(handle)
  // 合成事件没有浏览器分配的活动指针。
  vi.spyOn(handle, 'setPointerCapture').mockImplementation(() => {})
  async function pointer(type: string, delta = 0) {
    handle.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: edge - 3 + delta }))
    await nextTick()
  }
  await pointer('pointerdown')
  await pointer('pointermove', -32)
  expect(guide.getBoundingClientRect().left).toBeCloseTo(edge - 32)
  expect(guide.getBoundingClientRect().bottom).toBeCloseTo(cell.getBoundingClientRect().bottom)
  expect(header.offsetWidth).toBe(184)
  expect(cell.offsetWidth).toBe(184)
  await pointer('pointercancel')
  expect(guide.getClientRects()).toHaveLength(0)
  expect(cell.offsetWidth).toBe(184)
  await table.setProps({ showSummary: true })
  await pointer('pointerdown')
  expect(guide.getBoundingClientRect().bottom).toBeCloseTo(table.get('tfoot').element.getBoundingClientRect().bottom)
  await pointer('pointermove', -32)
  await table.get('[role=separator]').trigger('keydown', { key: 'Escape' })
  await pointer('pointerup', -32)
  expect(guide.getClientRects()).toHaveLength(0)
  expect(cell.offsetWidth).toBe(184)
  await pointer('pointerdown')
  await table.setProps({ loading: true })
  expect(guide.getClientRects()).toHaveLength(0)
  await pointer('pointerup', -32)
  expect(cell.offsetWidth).toBe(184)
  await table.setProps({ loading: false })
  await pointer('pointerdown')
  await pointer('pointermove', -128)
  expect(guide.getBoundingClientRect().left).toBeCloseTo(edge - 88)
  expect(table.emitted('headerDragend')).toBeUndefined()
  await pointer('pointerup', -128)
  expect(guide.getClientRects()).toHaveLength(0)
  const animations = table.get('colgroup').element.getAnimations({ subtree: true })
  expect(animations.length).toBeGreaterThan(0)
  for (const animation of animations) {
    animation.pause()
    animation.currentTime = 50
  }
  expect(header.offsetWidth).toBeGreaterThan(96)
  expect(header.offsetWidth).toBeLessThan(184)
  expect(cell.offsetWidth).toBe(header.offsetWidth)
  expect(table.get<HTMLElement>('tfoot td:nth-child(2)').element.offsetWidth).toBe(header.offsetWidth)
  animations.forEach(animation => animation.finish())
  expect(header.getBoundingClientRect().right).toBeCloseTo(edge - 88)
  expect(header.offsetWidth).toBe(96)
  expect(cell.offsetWidth).toBe(96)
  expect(table.emitted('headerDragend')).toHaveLength(1)
  expect(table.emitted('headerDragend')?.[0]?.slice(0, 2)).toEqual([96, 184])
  const { left, top, height } = cell.getBoundingClientRect()
  expect(document.elementFromPoint(left - 10, top + height / 2)?.closest('td')).toBe(table.get('td:first-child').element)
})

it('最右端连续调宽时固定操作列贴边，收窄后消除多余滚动范围且手柄始终可用', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns: [
        { key: 'name', minWidth: 192 },
        { key: 'time', width: 128, resizable: true },
        { key: 'actions', kind: 'actions', width: 72 },
      ],
      data: [
        { id: 1, name: 'A' },
      ],
    },
  })
  const wrap = table.get<HTMLElement>('.z-scrollbar__wrap').element
  const handle = table.get('[role=separator]')
  const time = table.get<HTMLElement>('th:nth-child(2)').element
  const name = table.get<HTMLElement>('th:first-child').element
  const actions = table.get<HTMLElement>('th:last-child').element
  const checkEdge = () => {
    const { right, top } = time.getBoundingClientRect()
    expect(actions.getBoundingClientRect().right).toBeCloseTo(wrap.getBoundingClientRect().right)
    expect(actions.offsetWidth).toBe(72)
    expect(right).toBeCloseTo(actions.getBoundingClientRect().left)
    expect(document.elementFromPoint(right + 3, top + 10)).toBe(handle.element)
  }
  wrap.scrollLeft = wrap.scrollWidth
  await expect.poll(() => wrap.scrollLeft).toBe(32)
  await handle.trigger('keydown', { key: 'ArrowLeft' })
  expect(time.offsetWidth).toBe(120)
  expect(wrap.scrollWidth).toBe(384)
  expect(wrap.scrollLeft).toBe(24)
  checkEdge()
  await handle.trigger('keydown', { key: 'ArrowRight' })
  expect(wrap.scrollLeft).toBe(32)
  checkEdge()
  await handle.trigger('keydown', { key: 'ArrowLeft' })
  table.element.style.width = '400px'
  await expect.poll(() => name.offsetWidth).toBe(208)
  checkEdge()
  await handle.trigger('keydown', { key: 'ArrowLeft' })
  expect(time.offsetWidth).toBe(112)
  expect(name.offsetWidth).toBe(216)
  expect(wrap.scrollLeft).toBe(0)
  expect(wrap.scrollWidth).toBe(wrap.clientWidth)
  expect(table.get('.z-scrollbar__track--horizontal').isVisible()).toBe(false)
  checkEdge()
  table.element.style.width = '380px'
  await expect.poll(() => name.offsetWidth).toBe(196)
  await userEvent.dblClick(handle.element)
  await Promise.all(table.get('table').element.getAnimations({ subtree: true }).map(animation => animation.finished))
  expect(time.offsetWidth).toBe(128)
  await expect.poll(() => wrap.scrollLeft).toBe(12)
  checkEdge()
})

it('弹性列调宽手柄的当前值随容器和相邻列宽度变化', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns: [
        { key: 'count', width: 84, resizable: true },
        { key: 'name', minWidth: 96, resizable: true },
      ],
      data: [
        { id: 1, name: 'A', count: 3 },
      ],
    },
  })
  const [count, name] = table.findAll('[role=separator]')
  const width = () => Number(name!.attributes('aria-valuenow'))
  await expect.poll(width).toBe(276)
  table.element.style.width = '180px'
  await expect.poll(width).toBe(96)
  await name!.trigger('keydown', { key: 'ArrowLeft' })
  expect(table.emitted('headerDragend')).toBeUndefined()
  table.element.style.width = '400px'
  await expect.poll(width).toBe(316)
  await count!.trigger('keydown', { key: 'ArrowRight' })
  await expect.poll(width).toBe(308)
  await name!.trigger('keydown', { key: 'ArrowLeft' })
  expect(width()).toBe(300)
})

it('双击表头留白或手柄只还原当前列，弹性列重新参与布局且不触发排序', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns: [
        { key: 'id', width: 100, resizable: true },
        {
          key: 'name',
          minWidth: 100,
          resizable: true,
          sortable: true,
          label: 'Name',
        },
        { key: 'group', minWidth: 100, resizable: true },
      ],
      data: [
        { id: 1, name: 'A', group: 'B' },
      ],
    },
  })
  const [id, name, group] = table.findAll<HTMLElement>('[role=separator]')
  const widths = () => table.findAll('th').map(cell => cell.element.offsetWidth)
  expect(widths()).toEqual([100, 130, 130])
  await id!.trigger('keydown', { key: 'ArrowRight' })
  await name!.trigger('keydown', { key: 'ArrowRight' })
  await group!.trigger('keydown', { key: 'ArrowLeft' })
  // 所有弹性列都已手调，缩窄末列后仍由另一列补足容器剩余的 8px。
  expect(widths()).toEqual([108, 142, 110])
  await name!.trigger('keydown', { key: 'ArrowRight' })
  expect(widths()).toEqual([108, 150, 110])

  const header = table.get<HTMLTableCellElement>('th:nth-child(2)').element
  await userEvent.dblClick(header, {
    position: { x: 100, y: header.offsetHeight / 2 },
  })
  expect(table.get('col:nth-child(2)').element.getAnimations()).toHaveLength(1)
  await expect.poll(widths).toEqual([108, 142, 110])
  expect(name!.attributes('aria-valuenow')).toBe('142')
  expect(table.emitted('sortChange')).toBeUndefined()
  await name!.trigger('keydown', { key: 'ArrowLeft' })
  await userEvent.dblClick(name!.element)
  await expect.poll(widths).toEqual([108, 142, 110])
  expect(table.emitted('sortChange')).toBeUndefined()
  await userEvent.dblClick(group!.element)
  await expect.poll(widths).toEqual([108, 126, 126])
  id!.element.focus()
  await userEvent.keyboard('{Enter}')
  await expect.poll(widths).toEqual([100, 130, 130])
  table.element.style.width = '400px'
  await expect.poll(widths).toEqual([100, 150, 150])
})

it('调宽后显隐相邻列时平滑收放，固定列和手动列宽保持不变', async () => {
  const name = { key: 'name', minWidth: 100 }
  const count = { key: 'count', width: 80, resizable: true }
  const group = { key: 'group', width: 90 }
  const actions = { key: 'actions', kind: 'actions' as const, width: 60 }
  const columns = [name, count, group, actions]
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns,
      data: [
        {
          id: 1,
          name: 'A',
          count: 3,
          group: 'B',
        },
      ],
      showSummary: true,
    },
  })
  const widths = () => table.findAll('th').map(cell => cell.element.offsetWidth)
  const midpoint = async () => {
    await nextTick()
    const animations = table.get('table').element.getAnimations({ subtree: true })
    for (const animation of animations) {
      animation.pause()
      animation.currentTime = 50
    }
    const first = widths()[0]!
    expect(first).toBeGreaterThan(122)
    expect(first).toBeLessThan(212)
    expect(widths().at(-1)).toBe(60)
    for (const row of table.findAll('tbody tr, tfoot tr'))
      expect(row.findAll('td').map(cell => cell.element.offsetWidth)).toEqual(widths())
    animations.forEach(animation => animation.finish())
  }
  await table.get('[role=separator]').trigger('keydown', { key: 'ArrowRight' })
  expect(widths()).toEqual([122, 88, 90, 60])
  await table.setProps({
    columns: [name, count, actions],
  })
  await midpoint()
  expect(widths()).toEqual([212, 88, 60])
  await table.setProps({ columns })
  await midpoint()
  expect(widths()).toEqual([122, 88, 90, 60])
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

it('键盘聚焦调宽手柄和排序按钮时会避开两侧固定列', async () => {
  const table = mount(Table, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: {
      columns: [
        { key: 'select', type: 'selection' },
        {
          key: 'name',
          width: 270,
          label: 'Name',
          sortable: true,
          resizable: true,
        },
        { key: 'description', width: 360 },
        { key: 'actions', kind: 'actions', width: 80 },
      ],
      data: [
        { id: 1, name: 'Zoe' },
      ],
    },
  })
  const viewport = table.get<HTMLElement>('.z-scrollbar__wrap').element
  const sort = table.get('th button').element
  const handle = table.get('[role=separator]').element
  table.get<HTMLInputElement>('thead input').element.focus()
  await userEvent.keyboard('{Tab}{Tab}')
  expect(document.activeElement).toBe(handle)
  await expect.poll(() => handle.getBoundingClientRect().right)
    .toBeLessThanOrEqual(table.get('th:last-child').element.getBoundingClientRect().left)
  expect(viewport.scrollLeft).toBeGreaterThan(0)
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  expect(document.activeElement).toBe(sort)
  await expect.poll(() => sort.getBoundingClientRect().left)
    .toBeGreaterThanOrEqual(table.get('th:first-child').element.getBoundingClientRect().right)
})

it('点击列名或箭头排序，留白不触发排序，边缘调宽和键盘操作保持独立', async () => {
  applyTheme(document.documentElement, createTheme())
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: [
        {
          key: 'name',
          label: '姓名',
          width: 180,
          sortable: true,
          resizable: true,
        },
      ],
      data: [
        { name: 'A' },
      ],
    },
  })
  const sort = table.get('th button').element
  const header = table.get('th')
  const { right, top, height, width } = header.element.getBoundingClientRect()
  expect(document.elementFromPoint(right - 4, top + height / 2)).toBe(table.get('[role=separator]').element)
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
  await table.setProps({
    sort: { key: 'name', direction: 'asc' },
  })
  expect(header.attributes('aria-sort')).toBe('ascending')
  await userEvent.keyboard(' ')
  expect(table.emitted('sortChange')?.at(-1)).toEqual([
    { key: 'name', direction: 'desc' },
  ])
  await table.setProps({
    sort: { key: 'name', direction: 'desc' },
  })
  expect(header.attributes('aria-sort')).toBe('descending')
  await userEvent.keyboard('{Enter}')
  expect(table.emitted('sortChange')?.at(-1)).toEqual([undefined])
  await userEvent.click(header.element, {
    position: { x: width - 28, y: height / 2 },
  })
  expect(table.emitted('sortChange')).toHaveLength(3)
  await userEvent.click(table.get('th button > span:first-child').element)
  expect(table.emitted('sortChange')).toHaveLength(4)
  await userEvent.click(table.get('th button svg').element)
  expect(table.emitted('sortChange')).toHaveLength(5)
})
