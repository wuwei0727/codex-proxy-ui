import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import RadioGroup from '../components/RadioGroup.vue'
import '../../../styles/index.css'

it('原生单选框通过方向键跳过禁用项并循环选择', async () => {
  const group = mount(RadioGroup, {
    attachTo: document.body,
    props: {
      ariaLabel: '范围',
      modelValue: 1,
      options: [
        { value: 1, label: '本地' },
        { value: 2, label: '停用', disabled: true },
        { value: 3, label: '全部' },
      ],
    },
  })
  await expect.element(page.getByRole('radiogroup', { name: '范围' })).toBeInTheDocument()
  group.vm.focus()
  const first = page.getByRole('radio', { name: '本地' })
  const last = page.getByRole('radio', { name: '全部' })
  await expect.element(first).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(last).toHaveFocus()
  await expect.element(last).toBeChecked()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(first).toHaveFocus()
  await expect.element(first).toBeChecked()
  expect(group.emitted('change')).toEqual([
    [3],
    [1],
  ])
})
