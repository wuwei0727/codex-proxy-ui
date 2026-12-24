import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { applyTheme, createTheme } from '../../../theme'
import Switch from '../Switch.vue'
import '../../../styles/index.css'

it.each([
  { size: 'small', width: '' },
  { size: 'default', width: 56 },
  { size: 'large', width: '5rem' },
] as const)('$size 开关在缩放下保持布局位置不变，滑块对齐轨道两端', async ({ size, width }) => {
  applyTheme(document.documentElement, createTheme())
  const field = mount(Switch, {
    attachTo: document.body,
    attrs: { style: 'zoom: 0.8' },
    props: {
      modelValue: false,
      size,
      width,
      inlinePrompt: true,
      activeText: '开',
      inactiveText: '关',
    },
  })
  const track = field.get('input + span').element
  const thumb = field.get<HTMLSpanElement>('input + span > span:last-child').element
  const anchor = thumb.offsetLeft
  const inset = thumb.getBoundingClientRect().left - track.getBoundingClientRect().left
  for (const modelValue of [true, false]) {
    await field.setProps({ modelValue })
    await expect.poll(() => {
      const bounds = track.getBoundingClientRect()
      const knob = thumb.getBoundingClientRect()
      return modelValue
        ? bounds.right - knob.right
        : knob.left - bounds.left
    }).toBeCloseTo(inset, 1)
    expect(thumb.offsetLeft).toBe(anchor)
  }
})
