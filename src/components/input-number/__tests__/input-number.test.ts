import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import InputNumber from '../InputNumber.vue'

it('steps decimal values precisely and stops at the configured bounds', async () => {
  const field = mount(InputNumber, { props: { modelValue: 0.1, min: 0.1, max: 0.3, step: 0.1, controls: true, unit: 'ms' } })
  const [minus, plus] = field.findAll('button')
  expect(minus!.element.disabled).toBe(true)
  await plus!.trigger('click')
  expect(field.emitted('change')).toEqual([[0.2]])
  await field.setProps({ modelValue: 0.2 })
  await plus!.trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([0.3])
  await field.setProps({ modelValue: 0.3 })
  expect(plus!.element.disabled).toBe(true)
  expect(field.text()).toContain('ms')
})

it('rounds and clamps commits, restores an empty draft, and supports readonly', async () => {
  const field = mount(InputNumber, { props: { modelValue: 4, precision: 1, max: 6, controls: false } })
  const input = field.get('input')
  await input.setValue('4.67')
  await input.setValue('12')
  expect(field.emitted('change')).toEqual([[4.7], [6]])
  await field.setProps({ modelValue: 6 })
  await input.setValue('')
  expect(input.element.value).toBe('6')
  expect(field.find('button').exists()).toBe(false)
  await field.setProps({ readonly: true })
  expect(input.element.readOnly).toBe(true)
})
