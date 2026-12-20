import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import IconButton from '../IconButton.vue'

it('names its toggle, forwards clicks and replaces the glyph while busy', async () => {
  const button = mount(IconButton, {
    props: { ariaLabel: 'Pin', pressed: false },
    slots: { default: 'pin', loading: 'busy' },
  })
  expect(button.attributes('aria-label')).toBe('Pin')
  expect(button.attributes('aria-pressed')).toBe('false')
  await button.trigger('click')
  await button.setProps({ loading: true, pressed: true })
  expect(button.text()).toBe('busy')
  expect(button.attributes('aria-pressed')).toBe('true')
  expect(button.attributes('aria-busy')).toBe('true')
  await button.trigger('click')
  await button.setProps({ disabled: true, loading: false })
  await button.trigger('click')
  expect(button.emitted('click')).toHaveLength(1)
})
