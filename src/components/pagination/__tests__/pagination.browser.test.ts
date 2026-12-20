import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { applyTheme, createTheme } from '../../../theme'
import Pagination from '../Pagination.vue'
import '../../../styles/index.css'

it('首尾保留连续页码，省略号支持鼠标和键盘跳转并限制在首尾页内', async () => {
  applyTheme(document.documentElement, createTheme())
  await page.viewport(800, 480)
  const pager = mount(Pagination, {
    attachTo: document.body,
    global: {
      stubs: { 'transition-group': false },
    },
    props: { total: 100, pageSize: 10 },
  })
  const nav = page.getByRole('navigation', { name: 'Pagination' })
  const numbers = () => nav.getByRole('button').elements().map(button => button.textContent).filter(Boolean)
  const forward = nav.getByRole('button', { name: 'Jump forward 5 pages' })
  const back = nav.getByRole('button', { name: 'Jump back 5 pages' })

  await expect.poll(numbers).toEqual(['1', '2', '3', '4', '5', '6', '10'])
  await nav.getByRole('button', { name: '4' }).click()
  expect(numbers()).toEqual(['1', '2', '3', '4', '5', '6', '10'])
  await nav.getByRole('button', { name: '5' }).click()
  expect(numbers()).toEqual(['1', '3', '4', '5', '6', '7', '10'])
  await forward.click()
  expect(numbers()).toEqual(['1', '5', '6', '7', '8', '9', '10'])
  back.element().focus()
  await userEvent.keyboard('{Enter}')
  await back.click()
  expect(pager.emitted('currentChange')).toEqual([
    [4],
    [5],
    [10],
    [5],
    [1],
  ])

  await page.viewport(440, 480)
  await expect.poll(numbers).toEqual(['1', '2', '3', '10'])
  await forward.click()
  await expect.element(nav.getByRole('button', { name: '6' })).toHaveAttribute('aria-current', 'page')
  await pager.setProps({ disabled: true })
  await expect.element(forward).toBeDisabled()
  await expect.element(back).toBeDisabled()
})

it('跨过省略号边界或在中间连续翻页时，新旧选中页从原位开始变色', async () => {
  applyTheme(document.documentElement, createTheme())
  await page.viewport(800, 480)
  const pager = mount(Pagination, {
    attachTo: document.body,
    global: {
      stubs: { 'transition-group': false },
    },
    props: { total: 2760, pageSize: 10, currentPage: 4 },
  })
  const nav = page.getByRole('navigation', { name: 'Pagination' })
  const button = (n: number) => nav.getByRole('button', {
    name: String(n),
    exact: true,
  })
  await expect.element(button(5)).toBeVisible()

  for (const target of [5, 6, 5, 4]) {
    const pages = [
      button(pager.props('currentPage')!).element(),
      button(target).element(),
    ]
    const positions = () => pages.map(el => el.getBoundingClientRect().left)
    const before = positions()
    await pager.setProps({ currentPage: target })

    expect(positions()).toEqual(before)
    for (const el of pages)
      expect(el.getAnimations().some(a => a instanceof CSSTransition && a.transitionProperty === 'background-color')).toBe(true)

    await expect.poll(() => nav.element().getAnimations({ subtree: true })).toHaveLength(0)
    expect(positions()[1]).toBe(before[0])
  }
})
