import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { applyTheme, createTheme } from '../../../theme'
import Table from '../Table.vue'
import '../../../styles/index.css'

it('普通行和选中行的固定列与滚动列同步过渡背景', async () => {
  applyTheme(document.documentElement, createTheme())
  const table = mount(Table, {
    attachTo: document.body,
    props: {
      columns: [{ key: 'id', fixed: 'left' }, { key: 'name' }],
      data: [{ id: 1, name: 'First' }, { id: 2, name: 'Second' }],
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
        { key: 'id', label: 'ID', fixed: 'left', width: 70 },
        { key: 'description', label: 'Description', width: 500 },
        { key: 'action', label: 'Action', fixed: 'right', width: 90 },
      ],
      data: [{ id: 1, description: 'First record', action: 'Open' }],
    },
  })
  const [left, middle, right] = table.findAll('tbody td').map(cell => cell.element)
  const viewport = middle!.closest<HTMLElement>('[tabindex="0"]')!
  const x = (element: Element) => element.getBoundingClientRect().x
  const before = [x(left!), x(middle!), x(right!)]
  viewport.scrollLeft = 120
  await expect.poll(() => x(middle!)).toBeLessThan(before[1]! - 100)
  expect(x(left!)).toBeCloseTo(before[0]!)
  expect(x(right!)).toBeCloseTo(before[2]!)
})
