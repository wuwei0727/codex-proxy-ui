import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Table from '../Table.vue'
import '../../../styles/index.css'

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
