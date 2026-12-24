import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Checkbox from '../Checkbox.vue'

it('supports mixed state, native field attributes and boolean change events', async () => {
  const field = mount(Checkbox, {
    props: { modelValue: false, indeterminate: true, label: 'All' },
    attrs: { name: 'all' },
  })
  await field.vm.$nextTick()
  const input = field.get('input')
  expect(input.element.indeterminate).toBe(true)
  expect(input.attributes('name')).toBe('all')
  await input.setValue(true)
  expect(field.emitted('change')).toEqual([
    [true],
  ])
  expect(field.emitted('update:modelValue')).toEqual([
    [true],
  ])
  await field.setProps({ modelValue: false, indeterminate: false, disabled: true })
  expect(input.element.disabled).toBe(true)
  expect(input.element.indeterminate).toBe(false)
  expect(field.emitted('change')).toHaveLength(1)
})
