import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { applyTheme, createTheme, themeColorPresets } from '../../../theme'
import { compositeOnBackground, contrastRatio } from '../../../theme/core/color'
import DatePicker from '../DatePicker.vue'
import '../../../styles/index.css'

it.each(['light', 'dark'] as const)('%s 日历选中日期和范围端点使用可读的前景与底色', async (scheme) => {
  const colors = themeColorPresets.map(({ id }) => ({ colorId: id }))
  for (const color of [
    ...colors,
    { colorId: 'custom' as const, primaryColor: '#FFE863' },
  ]) {
    applyTheme(document.documentElement, createTheme({ scheme, ...color }))
    const field = mount(DatePicker, {
      attachTo: document.body,
      props: {
        type: 'daterange',
        modelValue: ['2026-01-15', '2026-01-18'],
        valueFormat: 'YYYY-MM-DD',
        singlePanel: true,
        teleported: false,
      },
    })
    field.vm.handleOpen()
    await field.vm.$nextTick()
    for (const date of ['2026-01-15', '2026-01-18']) {
      const style = getComputedStyle(field.get(`button[aria-label="${date}"]`).element)
      const background = compositeOnBackground(style.backgroundColor, style.getPropertyValue('--z-color-bg-elevated'))
      expect(contrastRatio(compositeOnBackground(style.color, background), background)).toBeGreaterThanOrEqual(4.5)
    }
    field.unmount()
  }
})

it.each(['top', 'bottom'] as const)('日历靠近视口 %s 边缘时从输入框向可用空间滑入', async (edge) => {
  applyTheme(document.documentElement, createTheme())
  const field = mount(DatePicker, {
    attachTo: document.body,
    attrs: { class: 'schedule', style: `position: fixed; left: 40px; ${edge}: 20px` },
    props: { popperClass: 'schedule-panel', size: 'large' },
    global: {
      stubs: { transition: false },
    },
  })
  field.vm.handleOpen()
  await field.vm.$nextTick()
  const panel = document.getElementById(field.get('input').attributes('aria-controls')!)!
  expect(field.element.matches('.schedule.z-date-picker.z-date-picker--large.z-date-picker--date.is-open')).toBe(true)
  expect(panel.querySelector('.schedule-panel.z-date-picker__panel[role=dialog] .z-date-picker__calendar')).not.toBeNull()
  expect(panel.dataset.zPlacement).toBe(edge === 'top'
    ? 'bottom-start'
    : 'top-start')
  const start = panel.getBoundingClientRect()
  await expect.poll(() => getComputedStyle(panel).opacity).toBe('1')
  const end = panel.getBoundingClientRect()
  expect(end.x).toBeCloseTo(start.x)
  expect(Math.sign(end.y - start.y)).toBe(edge === 'top'
    ? 1
    : -1)
})
