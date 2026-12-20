import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Slider from '../Slider.vue'

it('exposes native range constraints and emits numeric input and commit values', async () => {
  const field = mount(Slider, {
    props: {
      modelValue: 5,
      min: 0,
      max: 10,
      step: 0.5,
      unit: '%',
    },
    attrs: { 'aria-label': 'Opacity' },
  })
  const input = field.get('input')
  expect(input.attributes('type')).toBe('range')
  expect(input.element.step).toBe('0.5')
  expect(input.attributes('aria-label')).toBe('Opacity')
  await input.setValue('7.5')
  expect(field.emitted('input')).toEqual([
    [7.5],
  ])
  expect(field.emitted('change')).toEqual([
    [7.5],
  ])
  await field.setProps({ modelValue: 3, disabled: true })
  expect(input.element.value).toBe('3')
  expect(input.element.disabled).toBe(true)
})
