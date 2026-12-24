import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import IconButton from '../IconButton.vue'

it('图标按钮默认实心，切换外观时保留语义类型', async () => {
  const button = mount(IconButton, {
    props: { ariaLabel: 'Save', type: 'primary' },
  })
  expect(button.classes()).toContain('z-icon-button--solid')
  await button.setProps({ plain: true })
  expect(button.classes()).toContain('z-icon-button--plain')
  await button.setProps({ text: true })
  expect(button.classes()).toContain('z-icon-button--text')
  await button.setProps({ link: true })
  expect(button.classes()).toContain('z-icon-button--link')
  expect(button.classes()).toContain('z-icon-button--primary')
})

it('names its toggle, forwards clicks and replaces the glyph while busy', async () => {
  const button = mount(IconButton, {
    props: { ariaLabel: 'Pin', pressed: false },
    slots: { default: 'pin', loading: 'busy' },
  })
  expect(button.attributes('aria-label')).toBe('Pin')
  expect(button.attributes('aria-pressed')).toBe('false')
  expect(button.get('.z-icon-button__icon').text()).toBe('pin')
  expect(button.classes()).not.toContain('is-pressed')
  await button.trigger('click')
  await button.setProps({ loading: true, pressed: true })
  expect(button.get('.z-icon-button__loading').text()).toBe('busy')
  expect(button.classes()).toContain('is-pressed')
  expect(button.attributes('aria-pressed')).toBe('true')
  expect(button.attributes('aria-busy')).toBe('true')
  await button.trigger('click')
  await button.setProps({ disabled: true, loading: false })
  await button.trigger('click')
  expect(button.emitted('click')).toHaveLength(1)
})
