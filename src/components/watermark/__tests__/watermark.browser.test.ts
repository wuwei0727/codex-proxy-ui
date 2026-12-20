import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import { ZWatermark } from '..'
import '../../../styles/index.css'

it('图片首次加载期间不闪现默认文字，移除图片后恢复文字', async () => {
  const mark = mount(ZWatermark, {
    props: { image: 'data:image/png;base64,AAAA' },
  })
  expect(mark.find('[aria-hidden]').exists()).toBe(false)
  await mark.setProps({ image: undefined })
  expect(mark.get('[aria-hidden]').attributes('style')).toContain('data:image/png')
})

it('按内容计算多行图案，响应字体、间距和偏移，水印不拦截操作', async () => {
  const mark = mount(ZWatermark, {
    attachTo: document.body,
    props: {
      content: ['Example', 'Internal'],
      rotate: 0,
      gap: [10, 16],
      offset: [1, 20],
      zIndex: 11,
    },
    slots: {
      default: () => h('button', 'Action'),
    },
  })
  const layer = mark.get('[aria-hidden]').element as HTMLElement
  const original = layer.style.backgroundImage
  const height = () => Number.parseFloat(layer.style.backgroundSize.split(' ')[1]!)
  const first = height()
  expect(original).toContain('data:image/png')
  expect(layer.style.backgroundPosition).toBe('-4px 0px')
  expect(layer.style.top).toBe('12px')
  expect(layer.style.zIndex).toBe('11')
  expect(document.elementFromPoint(3, 3)).toBe(mark.get('button').element)
  await mark.setProps({
    font: { fontGap: 13, fontWeight: 'normal', textAlign: 'start' },
  })
  expect(height()).toBe(first + 10)
  expect(layer.style.backgroundImage).not.toBe(original)
  await mark.setProps({ width: 100, height: 50, rotate: 90 })
  expect(height()).toBe(116)
  await mark.setProps({ content: '' })
  expect(layer.isConnected).toBe(false)
})

it('图片覆盖文字，加载失败回退，修改或移除水印层后复原，卸载后断开观察', async () => {
  const mark = mount(ZWatermark, {
    attachTo: document.body,
    attrs: { class: 'report' },
    props: { content: 'Fallback', rotate: 0 },
  })
  const root = mark.element
  expect(root.matches('.report.z-watermark')).toBe(true)
  const layer = mark.get('[aria-hidden]').element as HTMLElement
  const text = layer.style.backgroundImage
  await mark.setProps({ image: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="20" height="10" fill="red"/></svg>')}` })
  await expect.poll(() => layer.style.backgroundSize).toBe('440px 164px')
  expect(layer.style.backgroundImage).not.toBe(text)
  expect(layer.classList.contains('z-watermark__layer')).toBe(true)
  await mark.setProps({ image: 'data:image/png;base64,AAAA' })
  await expect.poll(() => layer.style.backgroundImage).toBe(text)
  layer.className = ''
  await expect.poll(() => layer.classList.contains('z-watermark__layer')).toBe(true)
  layer.style.display = 'none'
  await expect.poll(() => layer.style.display).toBe('')
  layer.remove()
  await expect.poll(() => root.contains(layer)).toBe(true)
  mark.unmount()
  layer.remove()
  await Promise.resolve()
  expect(root.contains(layer)).toBe(false)
})
