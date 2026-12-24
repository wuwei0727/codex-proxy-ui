import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { applyTheme, createTheme } from '../../../theme'
import { compositeOnBackground, contrastRatio } from '../../../theme/core/color'
import InputTag from '../InputTag.vue'
import '../../../styles/index.css'

it('exposes collapsed tags and removes a hidden tag by its original index', async () => {
  const field = mount(InputTag, {
    attachTo: document.body,
    props: {
      modelValue: ['Alpha', 'Beta', 'Gamma'],
      collapseTags: true,
      maxCollapseTags: 1,
      collapseTagsTooltip: true,
    },
    attrs: { style: 'width: 380px' },
  })
  const more = page.getByRole('button', { name: 'Show 2 more tags' })
  await more.click()
  const list = page.getByRole('dialog', { name: 'More tags' })
  await expect.element(list.getByText('Beta', { exact: true })).toBeVisible()
  await list.getByRole('button').last().click()
  expect(field.emitted('removeTag')).toEqual([
    ['Gamma', 2],
  ])
  expect(field.emitted('change')).toEqual([
    [
      ['Alpha', 'Beta'],
    ],
  ])
})

it('向右拖动一格后快速松手，相邻标签滑动让位且只更新一次', async () => {
  const field = mount(InputTag, {
    attachTo: document.body,
    props: {
      'modelValue': ['Alpha', 'Beta', 'Gamma'],
      'draggable': true,
      'onUpdate:modelValue': (modelValue: string[]) => {
        void field.setProps({ modelValue })
      },
    },
  })
  await expect.poll(() => getComputedStyle(field.get('[data-input-tag]').element).cursor).toBe('grab')
  const neighbor = field.findAll('[data-input-tag]')[1]!.element
  const start = neighbor.getBoundingClientRect().left
  const end = field.get('[data-input-tag]').element.getBoundingClientRect().left
  await page.getByText('Alpha', { exact: true }).dropTo(page.getByText('Beta', { exact: true }))
  await expect.poll(() => {
    const current = neighbor.getBoundingClientRect().left
    return current > end && current < start
  }, { interval: 10 }).toBe(true)
  await expect.poll(() => neighbor.getBoundingClientRect().left).toBe(end)
  expect(field.get('[data-input-tag]').element).toBe(neighbor)
  expect(field.emitted('change')).toEqual([
    [
      ['Beta', 'Alpha', 'Gamma'],
    ],
  ])
  expect(field.emitted('dragTag')).toEqual([
    [0, 1, 'after'],
  ])
  await page.getByText('Gamma', { exact: true }).dropTo(page.getByText('Beta', { exact: true }))
  expect(field.emitted('change')?.at(-1)).toEqual([
    ['Gamma', 'Beta', 'Alpha'],
  ])
  expect(field.emitted('dragTag')?.at(-1)).toEqual([2, 0, 'before'])
  await field.setProps({ readonly: true })
  expect(getComputedStyle(field.get('[data-input-tag]').element).cursor).not.toBe('grab')
})

it.each(['light', 'dark'] as const)('%s 标签在输入框聚焦前后保持弱底色和清晰文字', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const field = mount(InputTag, {
    attachTo: document.body,
    props: {
      modelValue: ['0 8 0 0 0'],
    },
  })
  field.element.style.transition = 'none'
  const tag = field.get('[data-input-tag]').element
  const input = field.get('input').element
  for (const focused of [false, true]) {
    if (focused)
      input.focus()
    else
      input.blur()
    await new Promise(requestAnimationFrame)
    const host = getComputedStyle(field.element).getPropertyValue('--z-color-bg-container')
    const background = compositeOnBackground(getComputedStyle(field.element).backgroundColor, host)
    const tagBackground = compositeOnBackground(getComputedStyle(tag).backgroundColor, background)
    const surfaceContrast = contrastRatio(tagBackground, background)
    expect(surfaceContrast).toBeGreaterThanOrEqual(1.1)
    expect(surfaceContrast).toBeLessThanOrEqual(1.25)
    const label = compositeOnBackground(getComputedStyle(tag).color, tagBackground)
    expect(contrastRatio(label, tagBackground)).toBeGreaterThanOrEqual(4.5)
  }
})
