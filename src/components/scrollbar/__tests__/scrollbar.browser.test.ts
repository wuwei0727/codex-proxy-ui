import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h, nextTick, shallowRef } from 'vue'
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

it('内容尺寸和滚动位置改变时只更新滑块，插槽自身的数据仍能刷新', async () => {
  const label = shallowRef('First')
  const content = vi.fn(() => h('div', { style: 'width:300px;height:300px' }, label.value))
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    props: { height: 180, horizontal: true, always: true },
    attrs: { style: 'width:180px' },
    slots: { default: content },
  })
  const view = bar.get<HTMLElement>('.z-scrollbar__view').element
  const vertical = bar.get<HTMLElement>('.z-scrollbar__track--vertical .z-scrollbar__thumb').element
  const horizontal = bar.get<HTMLElement>('.z-scrollbar__track--horizontal .z-scrollbar__thumb').element
  await expect.poll(() => vertical.offsetHeight).toBeGreaterThan(0)
  const height = vertical.offsetHeight
  const width = horizontal.offsetWidth
  content.mockClear()

  view.style.height = '600px'
  view.style.width = '600px'
  await expect.poll(() => vertical.offsetHeight).toBeLessThan(height)
  expect(horizontal.offsetWidth).toBeLessThan(width)

  const start = vertical.getBoundingClientRect().top
  const left = horizontal.getBoundingClientRect().left
  bar.vm.wrapRef!.scrollTo(120, 120)
  await expect.poll(() => vertical.getBoundingClientRect().top).toBeGreaterThan(start)
  expect(horizontal.getBoundingClientRect().left).toBeGreaterThan(left)
  expect(content).not.toHaveBeenCalled()

  label.value = 'Second'
  await nextTick()
  expect(view.textContent).toBe('Second')
})

it('容器缩放后点击轨道、拖动滑块仍按可见行程定位', async () => {
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    props: { height: 200, horizontal: true, always: true },
    attrs: { style: 'width:240px; transform:scale(1.25, 0.8)' },
    slots: { default: '<div style="width:1200px;height:2000px"></div>' },
  })
  const wrap = bar.vm.wrapRef!
  for (const axis of ['vertical', 'horizontal']) {
    const vertical = axis === 'vertical'
    const track = bar.get<HTMLElement>(`.z-scrollbar__track--${axis}`)
    const thumb = track.get<HTMLElement>('.z-scrollbar__thumb')
    await expect.poll(() => track.isVisible()).toBe(true)
    const rect = track.element.getBoundingClientRect()
    const size = thumb.element.getBoundingClientRect()
    const center = { bubbles: true, clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height / 2 }
    const range = vertical
      ? wrap.scrollHeight - wrap.clientHeight
      : wrap.scrollWidth - wrap.clientWidth
    const position = () => vertical ? wrap.scrollTop : wrap.scrollLeft

    track.element.dispatchEvent(new PointerEvent('pointerdown', center))
    await expect.poll(() => Math.abs(position() - range / 2)).toBeLessThanOrEqual(1)
    thumb.element.dispatchEvent(new PointerEvent('pointerdown', center))
    await nextTick()
    document.dispatchEvent(new PointerEvent('pointermove', {
      clientX: center.clientX + (rect.width - size.width) / 4,
      clientY: center.clientY + (rect.height - size.height) / 4,
    }))
    document.dispatchEvent(new PointerEvent('pointerup'))
    await expect.poll(() => Math.abs(position() - range * 0.75)).toBeLessThanOrEqual(1)
    await nextTick()
    expect(thumb.classes()).not.toContain('is-dragging')
  }
})

it('持续移动时从最后一次活动开始计时，悬停轨道期间保持可见', async () => {
  const bar = mount(Scrollbar, {
    attachTo: document.body,
    props: { height: 80 },
    slots: { default: '<div style="height:400px"></div>' },
  })
  const track = bar.get('.z-scrollbar__track--vertical')
  await bar.trigger('mouseleave')
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'performance'],
  })
  try {
    await bar.trigger('mousemove')
    await vi.advanceTimersByTimeAsync(1200)
    await bar.trigger('mousemove')
    await vi.advanceTimersByTimeAsync(1599)
    expect(track.classes()).toContain('opacity-100')
    await vi.advanceTimersByTimeAsync(1)
    expect(track.classes()).toContain('opacity-0')

    await bar.trigger('mousemove')
    await track.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(2000)
    expect(track.classes()).toContain('opacity-100')
    await track.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(1600)
    expect(track.classes()).toContain('opacity-0')
  }
  finally {
    vi.useRealTimers()
  }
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
