import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import CheckboxGroup from '../components/CheckboxGroup.vue'
import '../../../styles/index.css'

it('可用空格选择，Tab 跳过禁用项并在上限内切换选项', async () => {
  const group = mount(CheckboxGroup, {
    attachTo: document.body,
    props: {
      ariaLabel: '分组',
      max: 1,
      options: [
        { value: 1, label: '生产' },
        { value: 2, label: '停用', disabled: true },
        { value: 3, label: '测试' },
      ],
    },
  })
  await expect.element(page.getByRole('group', { name: '分组' })).toBeInTheDocument()
  group.vm.focus()
  const first = page.getByRole('checkbox', { name: '生产' })
  const last = page.getByRole('checkbox', { name: '测试' })
  await expect.element(first).toHaveFocus()
  await userEvent.keyboard(' ')
  await expect.element(first).toBeChecked()
  await expect.element(last).toBeDisabled()
  await userEvent.keyboard(' {Tab}')
  await expect.element(last).toHaveFocus()
  await userEvent.keyboard(' ')
  await expect.element(last).toBeChecked()
  expect(group.emitted('change')).toEqual([
    [
      [1],
    ],
    [[]],
    [
      [3],
    ],
  ])
})
