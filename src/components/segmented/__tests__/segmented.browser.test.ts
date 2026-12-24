import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { applyTheme, createTheme } from '../../../theme'
import Segmented from '../Segmented.vue'
import '../../../styles/index.css'

it('初次渲染、受控切换和容器变窄时保持选中项可见', async () => {
  const group = mount(Segmented, {
    attachTo: document.body,
    attrs: { style: 'width: 160px' },
    props: {
      modelValue: 'Last',
      options: [
        'First',
        'Long label',
        'Another option',
        'Last',
      ].map(label => ({ label, value: label })),
    },
  })
  const track = group.element
  async function expectVisible() {
    await expect.poll(() => {
      const selected = group.get('[aria-checked=true]').element.getBoundingClientRect()
      const bounds = track.getBoundingClientRect()
      const inset = Number.parseFloat(getComputedStyle(track).paddingLeft)
      return selected.left >= bounds.left + inset - 1 && selected.right <= bounds.right - inset + 1
    }).toBe(true)
  }
  await expectVisible()
  await group.setProps({ modelValue: 'First' })
  await expectVisible()
  await group.setProps({ modelValue: 'Last' })
  await expectVisible()
  track.style.width = '600px'
  await expect.poll(() => track.scrollLeft).toBe(0)
  track.style.width = '160px'
  await expectVisible()
})

it('选项字号跟随主题基础字号和控件尺寸', async () => {
  const group = mount(Segmented, {
    attachTo: document.body,
    props: {
      modelValue: 'a',
      options: [
        { value: 'a', label: 'Alpha' },
      ],
    },
  })
  for (const fontSize of [11, 16, 17]) {
    applyTheme(document.documentElement, createTheme({
      customization: {
        seed: { fontSize },
      },
    }))
    const sizes = []
    for (const size of ['small', 'default', 'large'] as const) {
      await group.setProps({ size })
      sizes.push(Number.parseFloat(getComputedStyle(group.get('button').element).fontSize))
    }
    expect(sizes).toEqual([fontSize - 2, fontSize - 1, fontSize])
  }
})

it.each(['light', 'dark'] as const)('keeps the selected background distinct and aligned in %s mode', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const group = mount(Segmented, {
    attachTo: document.body,
    props: {
      modelValue: 'usage',
      options: [
        { value: 'usage', label: 'Usage' },
        { value: 'latency', label: 'Latency' },
      ],
    },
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

it('网格里的分段控件按内容定宽，仅显式设置 w-full 时占满整行', async () => {
  const group = mount(Segmented, {
    attachTo: document.body,
    props: {
      modelValue: 'M',
      options: ['S', 'M', 'L'].map(value => ({ label: value, value })),
    },
  })
  const grid = group.element.parentElement!
  grid.style.display = 'grid'
  grid.style.width = '600px'
  expect(group.element.clientWidth).toBeGreaterThan(60)
  expect(group.element.clientWidth).toBeLessThan(grid.clientWidth / 2)
  group.element.classList.add('w-full')
  expect(group.element.clientWidth).toBe(grid.clientWidth)
})
