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
  expect(avatar.attributes('aria-label')).toBe('Ada')
  expect(avatar.text()).toBe('A')
  await avatar.get('img').trigger('load')
  expect(avatar.attributes('aria-label')).toBeUndefined()
  expect(avatar.text()).toBe('')
})

it('快速更换候选图片时忽略旧请求，清空地址后立即恢复回退内容', async () => {
  const avatar = mount(Avatar, {
    props: { srcSet: 'a.jpg 1x' },
    slots: { default: '青' },
  })
  const first = avatar.get('img')
  await first.trigger('load')
  await avatar.setProps({ srcSet: 'b.jpg 1x' })
  const stale = avatar.get('img[srcset="b.jpg 1x"]')
  await avatar.setProps({ srcSet: 'c.jpg 1x' })
  await stale.trigger('error')
  await stale.trigger('load')
  expect(avatar.emitted('error')).toBeUndefined()
  expect(avatar.get('img[srcset="a.jpg 1x"]').element).toBe(first.element)
  const last = avatar.get('img[srcset="c.jpg 1x"]')
  await last.trigger('load')
  expect(avatar.findAll('img')).toHaveLength(1)
  expect(avatar.get('img').element).toBe(last.element)
  await avatar.setProps({ srcSet: undefined })
  expect(avatar.find('img').exists()).toBe(false)
  expect(avatar.text()).toBe('青')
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
