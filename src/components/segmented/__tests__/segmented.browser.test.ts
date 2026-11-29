import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { applyTheme, createTheme } from '../../../theme'
import Segmented from '../Segmented.vue'
import '../../../styles/index.css'

it.each(['light', 'dark'] as const)('keeps the selected background distinct and aligned in %s mode', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const group = mount(Segmented, {
    attachTo: document.body,
    props: { modelValue: 'usage', options: [{ value: 'usage', label: 'Usage' }, { value: 'latency', label: 'Latency' }] },
  })
  const track = group.get('[role=radiogroup]').element
  async function expectAligned() {
    await expect.poll(() => {
      const indicator = track.querySelector(':scope > span')
      if (!indicator)
        return false
      const selected = group.get('[aria-checked=true]').element.getBoundingClientRect()
      const marker = indicator.getBoundingClientRect()
      return marker.width > 0 && Math.abs(marker.left - selected.left) < 1 && Math.abs(marker.width - selected.width) < 1
    }).toBe(true)
  }
  await expectAligned()
  expect(getComputedStyle(track.querySelector(':scope > span')!).backgroundColor).not.toBe(getComputedStyle(track).backgroundColor)
  await group.setProps({ modelValue: 'latency' })
  await expectAligned()
})
