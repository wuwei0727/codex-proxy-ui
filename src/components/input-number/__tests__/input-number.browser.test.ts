import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Input from '../../input/Input.vue'
import InputNumber from '../InputNumber.vue'
import '../../../styles/index.css'

it.each(['small', 'default', 'large'] as const)('%s 数字默认居中，切换对齐方式不影响编辑中的值', async (size) => {
  const field = mount(InputNumber, {
    attachTo: document.body,
    props: { modelValue: 12, size },
    attrs: { style: 'width: 320px' },
  })
  const input = field.get('input')
  expect(input.element.clientWidth).toBe(field.get('.z-input-number__wrapper').element.clientWidth)
  expect(getComputedStyle(input.element).textAlign).toBe('center')
  input.element.value = '123'
  await input.trigger('input')
  for (const align of ['left', 'right', 'center'] as const) {
    await field.setProps({ align })
    expect(getComputedStyle(input.element).textAlign).toBe(align)
    expect(input.element.value).toBe('123')
  }
  expect(field.emitted('change')).toBeUndefined()
})

it('隐藏步进按钮后沿用输入框排版，数值的对齐不移动后缀', async () => {
  const field = mount(InputNumber, {
    attachTo: document.body,
    props: { modelValue: 1200, controls: false, align: 'left' },
    attrs: { style: 'width: 320px' },
    slots: { suffix: '毫秒' },
  })
  const reference = mount(Input, {
    attachTo: document.body,
    props: { type: 'number' },
  })
  const input = field.get('input').element
  const style = getComputedStyle(input)
  const referenceStyle = getComputedStyle(reference.get('input').element)
  expect(style.textAlign).toBe('left')
  expect(style.fontFamily).toBe(referenceStyle.fontFamily)
  expect(style.fontWeight).toBe(referenceStyle.fontWeight)
  const suffix = field.get('.z-input-number__suffix').element
  const right = suffix.getBoundingClientRect().right
  await field.setProps({
    align: 'right',
    formatter: value => Number(value).toLocaleString('en-US'),
  })
  expect(input.value).toBe('1,200')
  expect(getComputedStyle(input).textAlign).toBe('right')
  expect(suffix.getBoundingClientRect().right).toBe(right)
})
