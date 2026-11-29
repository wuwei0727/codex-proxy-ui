import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Tag from '../Tag.vue'

it('adds a named close action only when requested and honors disabled', async () => {
  const tag = mount(Tag, { slots: { default: 'Production' } })
  expect(tag.find('button').exists()).toBe(false)
  await tag.setProps({ closable: true })
  const button = tag.get('button')
  const ids = button.attributes('aria-labelledby')!.split(' ')
  expect(ids.map(id => tag.get(`[id="${id}"]`).text())).toEqual(['Remove', 'Production'])
  await button.trigger('click')
  await tag.setProps({ closeLabel: 'Remove platform', disabled: true })
  expect(button.attributes('aria-label')).toBe('Remove platform')
  await button.trigger('click')
  expect(tag.emitted('close')).toHaveLength(1)
})
