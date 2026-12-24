import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Progress from '../Progress.vue'

it('clamps the announced and formatted value and keeps hidden text out of the output', async () => {
  const bar = mount(Progress, {
    props: {
      percentage: 120,
      format: value => `${value} done`,
    },
    attrs: { 'aria-label': 'Upload' },
  })
  expect(bar.get('[role=progressbar]').attributes('aria-valuenow')).toBe('100')
  expect(bar.attributes('aria-valuetext')).toBe('100 done')
  expect(bar.get('.z-progress__text').text()).toBe('100 done')
  await bar.setProps({ percentage: -4, textInside: true })
  expect(bar.classes()).toContain('is-text-inside')
  expect(bar.get('.z-progress__fill .z-progress__text').text()).toBe('0 done')
  await bar.setProps({ showText: false, percentage: Number.NaN })
  expect(bar.classes()).not.toContain('is-text-inside')
  expect(bar.text()).toBe('')
  expect(bar.attributes('aria-valuenow')).toBe('0')
})

it('uses inclusive color thresholds without sorting caller data in place', async () => {
  const color = [
    { color: 'red', percentage: 80 },
    { color: 'green', percentage: 50 },
  ]
  const bar = mount(Progress, {
    props: { color, percentage: 50 },
  })
  expect(bar.get('.z-progress__fill').attributes('style')).toContain('green')
  expect(color[0]!.percentage).toBe(80)
  await bar.setProps({ percentage: 100 })
  expect(bar.get('.z-progress__fill').attributes('style')).toContain('red')
})

it('绘制从顶部开始的圆环，按直径和线宽计算半径，零进度隐藏圆头', async () => {
  const ring = mount(Progress, {
    props: { type: 'circle', percentage: 0 },
  })
  const arc = () => ring.get('circle.z-progress__fill')
  expect(ring.get('svg.z-progress__ring').attributes('width')).toBe('126')
  expect(ring.get('g').attributes('transform')).toBe('rotate(-90 63 63)')
  expect(arc().attributes('opacity')).toBe('0')
  await ring.setProps({
    percentage: 25,
    width: 18,
    strokeWidth: 2,
    strokeLinecap: 'butt',
    showText: false,
    color: 'red',
  })
  expect(arc().attributes('r')).toBe('8')
  expect(arc().attributes('stroke-dashoffset')).toBe('75')
  expect(arc().attributes('stroke')).toBe('red')
  expect(ring.get('svg').attributes('stroke-linecap')).toBe('butt')
  expect(ring.attributes('aria-valuenow')).toBe('25')
  expect(ring.text()).toBe('')
  await ring.setProps({
    percentage: 101,
    showText: true,
    format: v => `${v} done`,
  })
  expect(arc().attributes('stroke-dashoffset')).toBe('0')
  expect(ring.text()).toBe('100 done')
})

it('仪表盘底部留空，默认插槽可以替换状态图标', async () => {
  const gauge = mount(Progress, {
    props: { type: 'dashboard', percentage: 50, status: 'warning' },
    slots: {
      default: ({ percentage }: { percentage: number }) => `占用 ${percentage}%`,
    },
  })
  expect(gauge.get('g').attributes('transform')).toBe('rotate(135 63 63)')
  expect(gauge.get('circle.z-progress__track').attributes('stroke-dashoffset')).toBe('25')
  expect(gauge.get('circle.z-progress__fill').attributes('stroke-dashoffset')).toBe('62.5')
  expect(gauge.get('.z-progress__text').text()).toBe('占用 50%')
  await gauge.setProps({ showText: false })
  expect(gauge.text()).toBe('')
  await gauge.setProps({ type: 'line', striped: true, stripedFlow: true })
  expect(gauge.classes()).toEqual(expect.arrayContaining(['z-progress', 'z-progress--line', 'z-progress--warning']))
  expect(gauge.classes()).not.toContain('z-progress--dashboard')
  expect(gauge.get('.z-progress__track .z-progress__fill').classes()).toEqual(expect.arrayContaining(['z-progress-striped', 'z-progress-flow']))
  expect(gauge.find('svg').exists()).toBe(false)
})
