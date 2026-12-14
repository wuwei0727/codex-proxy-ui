import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Button from '../Button.vue'

it('dispatches native clicks and exposes focus on the form button', async () => {
  const button = mount(Button, { attachTo: document.body, props: { nativeType: 'submit' }, slots: { default: 'Save', icon: 'plus' } })
  expect(button.attributes('type')).toBe('submit')
  expect(button.text()).toContain('plus')
  button.vm.focus()
  expect(document.activeElement).toBe(button.element)
  await button.trigger('click')
  expect(button.emitted('click')).toHaveLength(1)
  button.vm.blur()
  expect(document.activeElement).not.toBe(button.element)
})

it('replaces the icon while loading and blocks activation until enabled', async () => {
  const button = mount(Button, { props: { loading: true }, slots: { loading: 'waiting', icon: 'plus', default: 'Save' } })
  expect(button.text()).toContain('waiting')
  expect(button.text()).not.toContain('plus')
  expect(button.attributes('aria-busy')).toBe('true')
  await button.trigger('click')
  await button.setProps({ disabled: true, loading: false })
  await button.trigger('click')
  expect(button.emitted('click')).toBeUndefined()
  expect(button.text()).toContain('plus')
})

it('accepts icon components as defaults for both slots', async () => {
  const button = mount(Button, { props: { icon: () => 'icon', loadingIcon: () => 'pending', round: true }, slots: { default: 'Save' } })
  expect(button.text()).toBe('iconSave')
  await button.setProps({ loading: true })
  expect(button.text()).toBe('pendingSave')
  const custom = mount(Button, { props: { icon: () => 'icon' }, slots: { icon: 'custom', default: 'Save' } })
  expect(custom.text()).toBe('customSave')
})
