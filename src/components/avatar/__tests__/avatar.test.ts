import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Avatar from '../Avatar.vue'

it('falls back to the name on error and retries when the image changes', async () => {
  const avatar = mount(Avatar, {
    props: { src: 'a.jpg', alt: 'Ada', size: 48 },
    slots: { default: 'A' },
  })
  expect(avatar.get('img').attributes('alt')).toBe('Ada')
  await avatar.get('img').trigger('error')
  expect(avatar.emitted('error')).toHaveLength(1)
  expect(avatar.text()).toBe('A')
  expect(avatar.attributes('aria-label')).toBe('Ada')
  await avatar.setProps({ src: 'b.jpg', srcSet: 'b2.jpg 2x' })
  expect(avatar.get('img').attributes('srcset')).toBe('b2.jpg 2x')
  expect(avatar.attributes('aria-label')).toBeUndefined()
})
