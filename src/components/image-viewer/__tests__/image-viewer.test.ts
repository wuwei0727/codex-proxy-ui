import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import ImageViewer from '../ImageViewer.vue'

it('限制缩放范围，旋转后切换图片时恢复初始比例和方向', async () => {
  const viewer = mount(ImageViewer, {
    props: {
      urlList: ['a.svg', 'b.svg'],
      scale: 1.5,
      minScale: 1,
      maxScale: 2,
      zoomRate: 2,
    },
  })
  const image = viewer.get('img')
  const zoomIn = viewer.get<HTMLButtonElement>('[aria-label="Zoom in"]')
  const zoomOut = viewer.get<HTMLButtonElement>('[aria-label="Zoom out"]')
  expect(zoomIn.element.disabled).toBe(true)
  await image.trigger('load')
  await zoomIn.trigger('click')
  expect(image.element.style.transform).toContain('scale(2)')
  expect(zoomIn.element.disabled).toBe(true)
  await image.trigger('wheel', { deltaY: 1 })
  expect(zoomOut.element.disabled).toBe(true)
  await viewer.get('[aria-label="Rotate clockwise"]').trigger('click')
  expect(viewer.emitted('rotate')).toEqual([
    [90],
  ])
  expect(image.element.style.transform).toContain('rotate(90deg)')
  await viewer.get('[aria-label="Previous image"]').trigger('click')
  expect(viewer.emitted('switch')).toEqual([
    [1],
  ])
  const second = viewer.get('img')
  expect(second.attributes('src')).toBe('b.svg')
  expect(second.element.style.transform).toContain('rotate(0deg) scale(1.5)')
  expect(zoomIn.element.disabled).toBe(true)
})

it('预览失败后可切换恢复，更新列表不会产生额外切换事件', async () => {
  const viewer = mount(ImageViewer, {
    attrs: { class: 'gallery' },
    props: {
      urlList: ['one.svg', 'two.svg'],
      showProgress: true,
    },
    slots: {
      'viewer-placeholder': ({ src }) => `等待 ${src}`,
    },
  })
  const panel = viewer.get('.z-image-viewer.gallery[role=dialog]')
  const old = panel.get('img')
  expect(panel.classes()).toContain('is-loading')
  expect(viewer.text()).toContain('等待 one.svg')
  await old.trigger('error')
  expect(panel.classes()).toContain('is-error')
  expect(viewer.emitted('error')).toHaveLength(1)
  expect(viewer.text()).toContain('Image failed to load')
  viewer.vm.setActiveItem(1)
  await nextTick()
  expect(viewer.text()).toContain('等待 two.svg')
  expect(panel.classes()).not.toContain('is-error')
  expect(panel.get('.z-image-viewer__progress').text()).toBe('2 / 2')
  await viewer.get('img').trigger('load')
  expect(viewer.find('[role=status]').exists()).toBe(false)
  await viewer.setProps({
    urlList: ['one.svg'],
  })
  expect(viewer.get('img').attributes('src')).toBe('one.svg')
  await viewer.setProps({ urlList: [] })
  expect(panel.classes()).toContain('is-empty')
  expect(panel.classes()).not.toContain('is-loading')
  viewer.vm.setActiveItem(2)
  expect(viewer.text()).toContain('No data')
  expect(viewer.emitted('switch')).toEqual([
    [1],
  ])
})

it('自定义工具栏支持旋转与切换，Esc 和遮罩关闭可独立配置', async () => {
  const viewer = mount(ImageViewer, {
    props: {
      urlList: ['a.svg', 'b.svg'],
      closeOnPressEscape: false,
      hideOnClickModal: true,
    },
    global: {
      stubs: { transition: false },
    },
    slots: {
      toolbar: ({ actions, next }) => [
        h('button', {
          onClick: () => actions('anticlockwise', { rotateDeg: 45 }),
        }, '向左转'),
        h('button', { onClick: next }, '下一张'),
      ],
    },
  })
  await viewer.get('img').trigger('load')
  await viewer.get('[role=dialog]').trigger('keydown', { key: 'Escape' })
  expect(viewer.emitted('close')).toBeUndefined()
  const [left, next] = viewer.findAll('button').slice(-2)
  await left!.trigger('click')
  expect(viewer.emitted('rotate')).toEqual([
    [-45],
  ])
  await next!.trigger('click')
  expect(viewer.emitted('switch')).toEqual([
    [1],
  ])
  await viewer.get('button[tabindex="-1"]').trigger('click')
  await expect.poll(() => viewer.emitted('close')).toHaveLength(1)
})
