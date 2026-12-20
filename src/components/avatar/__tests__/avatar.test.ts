import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Avatar from '../Avatar.vue'

it('falls back to the name on error and retries when the image changes', async () => {
  const avatar = mount(Avatar, {
    props: { src: 'a.jpg', alt: 'Ada', size: 48 },
    slots: { default: 'A' },
  })
  expect(avatar.classes()).not.toContain('z-avatar--default')
  expect(avatar.get('img.z-avatar__image').attributes('alt')).toBe('Ada')
  await avatar.get('img').trigger('error')
  expect(avatar.emitted('error')).toHaveLength(1)
  expect(avatar.text()).toBe('A')
  expect(avatar.element.childElementCount).toBe(0)
  expect(avatar.attributes('aria-label')).toBe('Ada')
  await avatar.setProps({ src: 'b.jpg', srcSet: 'b2.jpg 2x' })
  expect(avatar.get('img.z-avatar__image').attributes('srcset')).toBe('b2.jpg 2x')
  expect(avatar.attributes('aria-label')).toBeUndefined()
})

it('头像加载失败后用图标替换图片，保留根元素上的尺寸、形状和自定义类', async () => {
  const avatar = mount(Avatar, {
    attrs: { class: 'profile' },
    props: { src: 'avatar.jpg', size: 'small', shape: 'square' },
  })
  await avatar.get('.z-avatar__image').trigger('error')
  expect(avatar.classes()).toEqual(expect.arrayContaining([
    'z-avatar',
    'z-avatar--small',
    'z-avatar--square',
    'profile',
  ]))
  expect(avatar.find('.z-avatar__image').exists()).toBe(false)
  expect(avatar.get('svg.z-avatar__icon').attributes('aria-hidden')).toBe('true')
})
