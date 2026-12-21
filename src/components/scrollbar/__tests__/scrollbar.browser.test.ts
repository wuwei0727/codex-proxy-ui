import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { nextTick } from 'vue'
import Scrollbar from '../Scrollbar.vue'
import '../../../styles/index.css'

it('scrolls real content in both directions, reports edges, and exposes top and bottom shortcuts', async () => {
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    props: { height: '80px', always: true, horizontal: true },
    attrs: { style: 'width: 100px' },
    slots: { default: '<div style="height:400px;width:400px">Content</div>' },
  })
  await nextTick()
  const wrap = bar.vm.wrapRef!
  expect(bar.get('.z-scrollbar__wrap').element).toBe(wrap)
  expect(bar.get('.z-scrollbar__view').text()).toBe('Content')
  expect(bar.findAll('.z-scrollbar__track .z-scrollbar__thumb')).toHaveLength(2)
  expect(wrap.scrollHeight).toBeGreaterThan(wrap.clientHeight)
  await bar.vm.scrollToBottom()
  wrap.dispatchEvent(new Event('scroll'))
  await expect.poll(() => bar.emitted('endReached')).toContainEqual(['bottom'])
  wrap.scrollLeft = wrap.scrollWidth
  wrap.dispatchEvent(new Event('scroll'))
  await expect.poll(() => bar.emitted('endReached')).toContainEqual(['right'])
  await bar.vm.scrollToTop()
  wrap.dispatchEvent(new Event('scroll'))
  await expect.poll(() => bar.emitted('scroll')?.at(-1)).toEqual([
    { scrollTop: 0, scrollLeft: 0 },
  ])
  await expect.poll(() => bar.emitted('endReached')).toContainEqual(['top'])
})

it('原生滚动条工具类不会改变同名组件的样式', () => {
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    slots: { default: '<pre class="z-scrollbar">Logs</pre>' },
  })
  expect(bar.element.matches('.z-scrollbar.z-scrollbar--custom')).toBe(true)
  expect(getComputedStyle(bar.element).scrollbarWidth).toBe('auto')
  expect(getComputedStyle(bar.get('pre').element).scrollbarWidth).toBe('thin')
})

it('honors explicit visibility on both axes for overflowing content', async () => {
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    props: { height: 80, horizontal: true, always: true },
    attrs: { style: 'width:100px' },
    slots: { default: '<div style="height:400px;width:400px">Both</div>' },
  })
  const tracks = () => bar.findAll(':scope > div').slice(1).map(track => getComputedStyle(track.element).opacity)
  // 指针停在容器上也会显示滚动条。先移出，再单独验证 always。
  await userEvent.hover(document.body)
  await expect.poll(tracks).toEqual(['1', '1'])
  await bar.setProps({ always: false })
  await expect.poll(tracks).toEqual(['0', '0'])
  await userEvent.hover(bar.element)
  await expect.poll(tracks).toEqual(['1', '1'])
  await userEvent.hover(document.body)
  await expect.poll(tracks).toEqual(['0', '0'])
  await bar.setProps({ always: true })
  await expect.poll(tracks).toEqual(['1', '1'])
})

it('binds an external target and restores its original scrollbar class on detach', async () => {
  const target = document.createElement('div')
  const bar = mount(Scrollbar, {
    props: { target },
  })
  await nextTick()
  expect(bar.vm.wrapRef).toBe(target)
  expect(target.classList.contains('z-scrollbar-hidden')).toBe(true)
  await bar.setProps({ target: 'document' })
  expect(target.classList.contains('z-scrollbar-hidden')).toBe(false)
  expect(bar.vm.wrapRef).toBe(document.scrollingElement)
})

it('键盘进入滚动区域时在裁剪范围内显示焦点', async () => {
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    props: { height: '80px' },
    slots: { default: '<div style="height:300px">Content</div>' },
  })
  await userEvent.keyboard('{Tab}')
  const wrap = bar.vm.wrapRef!
  expect(wrap).toBe(document.activeElement)
  expect(getComputedStyle(wrap).outlineStyle).toBe('solid')
  expect(Number.parseFloat(getComputedStyle(wrap).outlineOffset)).toBeLessThan(0)
})
