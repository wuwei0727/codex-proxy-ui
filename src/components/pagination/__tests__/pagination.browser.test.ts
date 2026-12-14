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
  expect(pager.emitted('currentChange')).toEqual([[4], [5], [10], [5], [1]])

  await page.viewport(440, 480)
  await expect.poll(numbers).toEqual(['1', '2', '3', '10'])
  await forward.click()
  await expect.element(nav.getByRole('button', { name: '6' })).toHaveAttribute('aria-current', 'page')
  await pager.setProps({ disabled: true })
  await expect.element(forward).toBeDisabled()
  await expect.element(back).toBeDisabled()
})
