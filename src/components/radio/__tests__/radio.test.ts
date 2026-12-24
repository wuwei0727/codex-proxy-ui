import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Radio from '../Radio.vue'

it('preserves numeric option values and reflects controlled group selection', async () => {
  const field = mount(Radio, {
    props: {
      modelValue: 1,
      value: 2,
      name: 'scope',
      label: 'Team',
    },
  })
  const input = field.get('input')
  expect(input.element.checked).toBe(false)
  expect(input.attributes('name')).toBe('scope')
  await input.setValue(true)
  expect(field.emitted('change')).toEqual([
    [2],
  ])
  expect(field.emitted('update:modelValue')).toEqual([
    [2],
  ])
  await field.setProps({ modelValue: 2, disabled: true })
  expect(input.element.checked).toBe(true)
  expect(input.element.disabled).toBe(true)
})
