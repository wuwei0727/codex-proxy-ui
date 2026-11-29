import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Pagination from '../Pagination.vue'

it('pages within bounds and distinguishes user changes from external updates', async () => {
  const pager = mount(Pagination, { props: { total: 61, pageSize: 20, currentPage: 1 } })
  const [previous, next] = [pager.get('nav > button:first-child'), pager.get('nav > button:last-child')]
  expect(previous.attributes('disabled')).toBeDefined()
  await next.trigger('click')
  expect(pager.emitted('currentChange')).toEqual([[2]])
  await pager.setProps({ currentPage: 4 })
  expect(next.attributes('disabled')).toBeDefined()
  expect(pager.get('[aria-current=page]').text()).toBe('4')
  expect(pager.emitted('currentChange')).toHaveLength(1)
})

it('changes page size, handles disabled controls and hides a single page when requested', async () => {
  const pager = mount(Pagination, { props: { total: 100, pageSize: 10, currentPage: 4, pageSizes: [10, 50] }, global: { stubs: { teleport: true } } })
  await pager.get('[role=combobox]').trigger('click')
  await pager.findAll('[role=option]').find(option => option.text().includes('50'))!.trigger('click')
  expect(pager.emitted('sizeChange')).toEqual([[50]])
  await pager.setProps({ disabled: true })
  expect(pager.get('nav > button:last-child').attributes('disabled')).toBeDefined()
  await pager.setProps({ total: 1, hideOnSinglePage: true })
  expect(pager.find('nav').exists()).toBe(false)
})
