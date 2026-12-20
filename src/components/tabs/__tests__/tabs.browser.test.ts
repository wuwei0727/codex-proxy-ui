import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import { ZTabPane, ZTabs } from '..'
import { applyTheme, createTheme } from '../../../theme'
import '../../../styles/index.css'

it.each(['light', 'dark'] as const)('窄屏键盘切换后显示完整标签和当前面板（%s）', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const tabs = mount(ZTabs, {
    attachTo: document.body,
    props: { type: 'card' },
    attrs: { 'aria-label': '视图', 'style': 'width: 180px' },
    slots: {
      default: () => ['已安装', '待安装', '扩展页面'].map(label =>
        h(ZTabPane, { label, class: 'flex' }, () => label)),
      actions: () => h('button', '刷新'),
    },
  })
  await page.getByRole('tab', { name: '已安装' }).click()
  await userEvent.keyboard('{End}')
  const last = page.getByRole('tab', { name: '扩展页面' })
  await expect.element(last).toHaveFocus()
  await expect.element(page.getByRole('tabpanel')).toHaveTextContent('扩展页面')
  const track = tabs.get('[role=tablist]').element
  const marker = track.querySelector('[aria-hidden=true]')!
  await expect.poll(() => {
    const selected = last.element().getBoundingClientRect()
    const indicator = marker.getBoundingClientRect()
    const actions = page.getByRole('button', { name: '刷新' }).element().getBoundingClientRect()
    return selected.width > 0 && selected.left >= 0 && selected.right < actions.left
      && Math.abs(indicator.width - selected.width) < 1 && Math.abs(indicator.left - selected.left) < 1
  }).toBe(true)
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByRole('button', { name: '刷新' })).toHaveFocus()
})

it.each(['top', 'left'] as const)('%s 默认标签的选中背景连续移动并贴合目标，切换被拒绝时保持原位', async (tabPosition) => {
  applyTheme(document.documentElement, createTheme())
  const tabs = mount(ZTabs, {
    attachTo: document.body,
    props: {
      tabPosition,
      beforeLeave: name => name !== 'blocked',
    },
    slots: {
      default: () => ['A', 'Longer label', 'blocked'].map(name => h(ZTabPane, { label: name, name })),
    },
  })
  const list = tabs.get('[role=tablist]').element
  await expect.poll(() => list.querySelector(':scope > span')?.clientWidth ?? 0).toBeGreaterThan(0)
  const marker = list.querySelector(':scope > span')!
  const axis = tabPosition === 'left'
    ? 'top'
    : 'left'
  const start = marker.getBoundingClientRect()
  const target = tabs.findAll('[role=tab]')[1]!
  await target.trigger('click')
  const slide = marker.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'transform')!
  expect(slide).toBeDefined()
  slide.pause()
  slide.currentTime = Number(slide.effect!.getTiming().duration) / 2
  const midway = marker.getBoundingClientRect()[axis]
  expect(midway).toBeGreaterThan(start[axis])
  expect(midway).toBeLessThan(target.element.getBoundingClientRect()[axis])
  for (const animation of marker.getAnimations())
    animation.finish()
  const end = marker.getBoundingClientRect()
  expect(Math.abs(end.width - target.element.getBoundingClientRect().width)).toBeLessThan(1)
  expect(Math.abs(end[axis] - target.element.getBoundingClientRect()[axis])).toBeLessThan(1)
  if (tabPosition === 'top')
    expect(end.width).toBeGreaterThan(start.width)
  await tabs.findAll('[role=tab]')[2]!.trigger('click')
  expect(target.attributes('aria-selected')).toBe('true')
  expect(marker.getAnimations()).toHaveLength(0)
})
