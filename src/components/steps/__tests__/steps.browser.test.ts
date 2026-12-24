import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import { ZStep, ZSteps } from '..'
import { applyTheme, createTheme } from '../../../theme'
import '../../../styles/index.css'

it('步骤可从水平居中切换到指定间距的垂直排列', async () => {
  applyTheme(document.documentElement, createTheme())
  const steps = mount(ZSteps, {
    attachTo: document.body,
    attrs: { style: 'width: 360px' },
    props: { alignCenter: true },
    slots: {
      default: () => ['选择', '校验', '导入'].map(title => h(ZStep, { title }, {
        icon: () => h('i', '*'),
      })),
    },
  })
  const positions = () => steps.findAll('i').map(icon => icon.element.getBoundingClientRect())
  const [first, second] = positions()
  expect(second!.top).toBeCloseTo(first!.top)
  expect(second!.left - first!.left).toBeCloseTo(120)
  const center = first!.left + first!.width / 2
  expect(Math.abs(center - steps.element.getBoundingClientRect().left - 60)).toBeLessThan(1)
  await steps.setProps({ direction: 'vertical', space: 72 })
  const [top, middle] = positions()
  expect(middle!.left).toBeCloseTo(top!.left)
  expect(middle!.top - top!.top).toBeCloseTo(72)
})

it.each(['horizontal', 'vertical'] as const)('%s 连接线从上一步向前填充，后退时反向收回', async (direction) => {
  applyTheme(document.documentElement, createTheme())
  const steps = mount(ZSteps, {
    attachTo: document.body,
    props: { direction, space: 100, finishStatus: 'success' },
    slots: {
      default: () => ['A', 'B'].map(title => h(ZStep, { title })),
    },
  })
  const track = steps.get('li > span').element
  const fill = track.firstElementChild!
  const axis = direction === 'horizontal'
    ? 'width'
    : 'height'
  const start = direction === 'horizontal'
    ? 'left'
    : 'top'
  const bounds = track.getBoundingClientRect()
  expect(fill.getBoundingClientRect()[axis]).toBe(0)
  for (const active of [1, 0]) {
    await steps.setProps({ active })
    const motion = fill.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'scale')!
    expect(motion).toBeDefined()
    motion.pause()
    motion.currentTime = Number(motion.effect!.getTiming().duration) / 2
    const midway = fill.getBoundingClientRect()
    expect(midway[axis]).toBeGreaterThan(0)
    expect(midway[axis]).toBeLessThan(bounds[axis])
    expect(midway[start]).toBeCloseTo(bounds[start])
    motion.finish()
    expect(fill.getBoundingClientRect()[axis]).toBeCloseTo(active * bounds[axis])
  }
})
