import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Tag from '../Tag.vue'

it('adds a named close action only when requested and honors disabled', async () => {
  const tag = mount(Tag, {
    slots: { default: 'Production' },
  })
  expect(tag.find('button').exists()).toBe(false)
  await tag.setProps({ closable: true })
  const button = tag.get('button.z-tag__close')
  expect(tag.get('.z-tag__content').text()).toBe('Production')
  const ids = button.attributes('aria-labelledby')!.split(' ')
  expect(ids.map(id => tag.get(`[id="${id}"]`).text())).toEqual(['Remove', 'Production'])
  await button.trigger('click')
  await tag.setProps({ closeLabel: 'Remove platform', disabled: true })
  expect(button.attributes('aria-label')).toBe('Remove platform')
  await button.trigger('click')
  expect(tag.emitted('close')).toHaveLength(1)
})

it('切换标签效果，禁用时忽略定制背景色', async () => {
  const tag = mount(Tag, {
    props: {
      type: 'success',
      effect: 'dark',
      hit: true,
      size: 'small',
    },
    slots: { default: 'Active' },
  })
  expect(tag.classes()).toEqual(expect.arrayContaining([
    'z-tag',
    'z-tag--small',
    'z-tag--success',
    'z-tag--dark',
    'is-hit',
    'bg-z-success',
  ]))
  expect(tag.classes()).toContain('inset-ring-current')
  await tag.setProps({ effect: 'plain', color: 'red', size: 'default' })
  expect(tag.classes()).toContain('z-tag--plain')
  expect(tag.classes()).not.toContain('z-tag--default')
  expect(tag.classes()).toContain('text-z-success-text')
  expect(tag.element.style.backgroundColor).toBe('red')
  await tag.setProps({ disabled: true })
  expect(tag.classes()).toContain('is-disabled')
  expect(tag.classes()).not.toContain('is-hit')
  expect(tag.element.style.backgroundColor).toBe('')
})
