import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Pagination from '../Pagination.vue'

it('pages within bounds and distinguishes user changes from external updates', async () => {
  const pager = mount(Pagination, {
    props: { total: 61, pageSize: 20, currentPage: 1 },
  })
  const [previous, next] = [
    pager.get('.z-pagination__pager .z-pagination__prev'),
    pager.get('.z-pagination__pager .z-pagination__next'),
  ]
  expect(previous.attributes('disabled')).toBeDefined()
  await next.trigger('click')
  expect(pager.emitted('update:currentPage')).toEqual([
    [2],
  ])
  expect(pager.emitted('currentChange')).toEqual([
    [2],
  ])
  const activePage = () => pager.get('.z-pagination__pages:not([inert]) .z-pagination__page.is-active[aria-current=page]')
  expect(activePage().text()).toBe('1')
  await pager.setProps({ currentPage: 4 })
  expect(next.attributes('disabled')).toBeDefined()
  expect(activePage().text()).toBe('4')
  expect(pager.emitted('currentChange')).toHaveLength(1)
})

it('corrects an out-of-range page once and respects a simultaneous reset by the parent', async () => {
  const pager = mount(Pagination, {
    props: { total: 100, pageSize: 10, currentPage: 4 },
  })
  await pager.setProps({ total: 20 })
  expect(pager.emitted('update:currentPage')).toEqual([
    [2],
  ])
  expect(pager.emitted('currentChange')).toEqual([
    [2],
  ])
  await pager.setProps({ currentPage: 2, total: 100 })
  expect(pager.get('[aria-current=page]').text()).toBe('2')
  await pager.setProps({ currentPage: 1, total: 0 })
  expect(pager.emitted('currentChange')).toHaveLength(1)
})

it('keeps the corrected page when uncontrolled and the total grows again', async () => {
  const pager = mount(Pagination, {
    props: { total: 100 },
  })
  await pager.get('[aria-label="Next page"]').trigger('click')
  expect(pager.get('[aria-current=page]').text()).toBe('2')
  await pager.setProps({ total: 0 })
  await pager.setProps({ total: 100 })
  expect(pager.get('[aria-current=page]').text()).toBe('1')
  expect(pager.emitted('currentChange')).toEqual([
    [2],
    [1],
  ])
})

it('changes page size, handles disabled controls and hides a single page when requested', async () => {
  const pager = mount(Pagination, {
    props: {
      total: 100,
      pageSize: 10,
      currentPage: 4,
      pageSizes: [10, 50],
      popperClass: 'sizes-panel',
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await pager.get('[role=combobox]').trigger('click')
  await pager.findAll('.sizes-panel [role=option]').find(option => option.text().includes('50'))!.trigger('click')
  expect(pager.emitted('sizeChange')).toEqual([
    [50],
  ])
  expect(pager.emitted('update:pageSize')).toEqual([
    [50],
  ])
  expect(pager.get('[role=combobox]').text()).toContain('10 / page')
  expect(pager.emitted('currentChange')).toBeUndefined()
  await pager.setProps({ pageSize: 50 })
  expect(pager.emitted('currentChange')).toEqual([
    [2],
  ])
  await pager.setProps({ disabled: true })
  expect(pager.get('nav > button:last-child').attributes('disabled')).toBeDefined()
  await pager.setProps({ total: 1, hideOnSinglePage: true })
  expect(pager.find('nav').exists()).toBe(false)
})
