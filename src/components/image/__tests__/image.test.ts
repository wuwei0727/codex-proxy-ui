import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import Image from '../Image.vue'

it('原生属性交给图片，加载失败后替换地址可恢复，旧图片事件不污染新状态', async () => {
  const picture = mount(Image, {
    props: {
      src: 'first.svg',
      fit: 'contain',
      alt: '图标',
      loading: 'eager',
      crossorigin: 'anonymous',
    },
    attrs: { class: 'thumbnail', referrerpolicy: 'no-referrer' },
    slots: { placeholder: '稍候', error: '无法显示' },
  })
  const container = picture.get('.z-image.thumbnail')
  expect(container.classes()).toContain('is-loading')
  expect(container.get('.z-image__placeholder').text()).toBe('稍候')
  const first = picture.get('img')
  expect(first.classes()).toContain('z-image__img')
  expect(first.classes()).not.toContain('thumbnail')
  expect(first.attributes()).toMatchObject({
    alt: '图标',
    loading: 'eager',
    referrerpolicy: 'no-referrer',
    crossorigin: 'anonymous',
  })
  expect(first.element.style.objectFit).toBe('contain')
  await first.trigger('error')
  expect(container.classes()).toContain('is-error')
  expect(picture.text()).toBe('无法显示')
  expect(picture.emitted('error')).toHaveLength(1)
  await picture.setProps({ src: 'second.svg' })
  expect(container.classes()).not.toContain('is-error')
  expect(picture.text()).toBe('稍候')
  const second = picture.get('img')
  await picture.setProps({ src: 'third.svg' })
  await second.trigger('error')
  expect(picture.text()).toBe('稍候')
  await picture.get('img').trigger('load')
  expect(container.classes()).not.toContain('is-loading')
  expect(picture.text()).toBe('')
  expect(picture.emitted('load')).toHaveLength(1)
  expect(picture.find('button').exists()).toBe(false)
  picture.vm.showPreview()
  await nextTick()
  expect(picture.find('[role=dialog]').exists()).toBe(false)
})

it('手动打开预览沿用调用方配置、插槽和索引，清空图片列表时退出', async () => {
  const picture = mount(Image, {
    props: {
      src: 'thumb.svg',
      previewSrcList: ['first.svg', 'second.svg'],
      initialIndex: 1,
      infinite: false,
      zIndex: 4300,
    },
    slots: {
      'viewer': '预览说明',
      'viewer-error': ({ activeIndex, src }) => `${activeIndex}: ${src}`,
      'progress': ({ activeIndex, total }) => `${activeIndex + 1} of ${total}`,
    },
  })
  picture.vm.showPreview()
  await nextTick()
  expect(picture.emitted('show')).toHaveLength(1)
  const dialog = picture.get('[role=dialog]')
  expect(dialog.classes()).toEqual(expect.arrayContaining(['z-image__viewer', 'z-image-viewer']))
  expect(dialog.attributes('style')).toContain('4300')
  expect(dialog.text()).toContain('预览说明')
  expect(dialog.text()).toContain('2 of 2')
  await dialog.get('img').trigger('error')
  expect(dialog.text()).toContain('1: second.svg')
  await dialog.trigger('keydown', { key: 'ArrowRight' })
  expect(picture.emitted('switch')).toBeUndefined()
  await dialog.trigger('keydown', { key: 'ArrowLeft' })
  expect(picture.emitted('switch')).toEqual([
    [0],
  ])
  await picture.setProps({ previewSrcList: [] })
  expect(picture.find('[role=dialog]').exists()).toBe(false)
  expect(picture.emitted('close')).toHaveLength(1)
})
