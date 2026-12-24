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

it('按钮式单选框按控件高度展示，尺寸切换后仍保留选中态', async () => {
  const group = mount(RadioGroup, {
    attachTo: document.body,
    attrs: { style: '--z-control-height: 38px; --z-control-height-sm: 30px' },
    props: {
      type: 'button',
      modelValue: 1,
      options: [
        { value: 1, label: '本地' },
      ],
    },
  })
  const option = group.get('.z-radio--button').element
  expect(option.classList[0]).toBe('z-radio')
  expect(getComputedStyle(option).minHeight).toBe('38px')
  await group.setProps({ size: 'small' })
  expect(getComputedStyle(option).minHeight).toBe('30px')
  expect(option.classList.contains('is-checked')).toBe(true)
})
