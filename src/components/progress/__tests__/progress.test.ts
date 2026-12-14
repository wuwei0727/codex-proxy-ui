import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Progress from '../Progress.vue'

it('clamps the announced and formatted value and keeps hidden text out of the output', async () => {
  const bar = mount(Progress, { props: { percentage: 120, format: value => `${value} done` }, attrs: { 'aria-label': 'Upload' } })
  expect(bar.get('[role=progressbar]').attributes('aria-valuenow')).toBe('100')
  expect(bar.attributes('aria-valuetext')).toBe('100 done')
  await bar.setProps({ percentage: -4, textInside: true })
  expect(bar.text()).toBe('0 done')
  await bar.setProps({ showText: false, percentage: Number.NaN })
  expect(bar.text()).toBe('')
  expect(bar.attributes('aria-valuenow')).toBe('0')
})

it('uses inclusive color thresholds without sorting caller data in place', async () => {
  const color = [{ color: 'red', percentage: 80 }, { color: 'green', percentage: 50 }]
  const bar = mount(Progress, { props: { color, percentage: 50 } })
  expect(bar.get('div > div > div').attributes('style')).toContain('green')
  expect(color[0]!.percentage).toBe(80)
  await bar.setProps({ percentage: 100 })
  expect(bar.get('div > div > div').attributes('style')).toContain('red')
})
