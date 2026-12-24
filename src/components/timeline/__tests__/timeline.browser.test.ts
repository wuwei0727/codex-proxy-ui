import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import { ZTimeline, ZTimelineItem } from '..'
import { applyTheme, createTheme } from '../../../theme'
import '../../../styles/index.css'

it('各排列模式下时间轴与内容相对位置正确，居中节点对齐内容', async () => {
  applyTheme(document.documentElement, createTheme())
  const timeline = mount(ZTimeline, {
    attachTo: document.body,
    attrs: { style: 'width: 320px' },
    slots: {
      default: () => ['创建', '提交'].map(label => h(ZTimelineItem, { center: true }, {
        default: () => h('strong', { style: 'display: block; height: 60px' }, label),
        dot: () => h('i', '●'),
      })),
    },
  })
  for (const [mode, expected] of [
    [
      'start',
      [true, true],
    ],
    [
      'end',
      [false, false],
    ],
    [
      'alternate',
      [true, false],
    ],
    [
      'alternate-reverse',
      [false, true],
    ],
  ] as const) {
    await timeline.setProps({ mode })
    const positions = timeline.findAll('li').map((item) => {
      const dot = item.get('i').element.getBoundingClientRect()
      const label = item.get('strong').element.getBoundingClientRect()
      expect(Math.abs(dot.top + dot.height / 2 - label.top - label.height / 2)).toBeLessThan(1)
      return dot.right < label.left
    })
    expect(positions).toEqual(expected)
  }
})

it('交错布局的时间戳紧贴正文，首行与节点对齐，不受外层大行高影响', () => {
  applyTheme(document.documentElement, createTheme())
  const timeline = mount(ZTimeline, {
    attachTo: document.body,
    attrs: { style: 'width: 320px; line-height: 32px' },
    props: { mode: 'alternate' },
    slots: {
      default: () => (['top', 'bottom'] as const).map(placement =>
        h(ZTimelineItem, { placement, timestamp: '09:10' }, () => '创建文档')),
    },
  })
  for (const item of timeline.findAll('li')) {
    const dot = item.get('[aria-hidden]').element.getBoundingClientRect()
    const [first, second] = item.findAll(':scope > div:last-child > div').map(row => row.element.getBoundingClientRect())
    expect(first!.height).toBe(20)
    expect(second!.top - first!.top).toBe(20)
    expect(dot.top + dot.height / 2).toBeCloseTo(first!.top + first!.height / 2)
  }
})
