import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Switch from '../Switch.vue'

it('toggles the boolean model and switches between inline and external labels', async () => {
  const field = mount(Switch, { props: { modelValue: false, label: 'Logging', activeText: 'On', inactiveText: 'Off', inlinePrompt: true } })
  const input = field.get('input')
  expect(input.attributes('role')).toBe('switch')
  expect(field.text()).toBe('Off')
  await input.setValue(true)
  expect(field.emitted('change')).toEqual([[true]])
  await field.setProps({ modelValue: true })
  expect(field.text()).toBe('On')
  await field.setProps({ inlinePrompt: false, disabled: true })
  expect(field.text()).toContain('On')
  expect(field.text()).toContain('Off')
  expect(input.element.disabled).toBe(true)
})
