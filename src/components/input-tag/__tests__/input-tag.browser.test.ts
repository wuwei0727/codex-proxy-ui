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

it('reorders editable tags by dragging them in the field', async () => {
  const field = mount(InputTag, {
    attachTo: document.body,
    props: {
      modelValue: ['Alpha', 'Beta', 'Gamma'],
      draggable: true,
    },
  })
  await expect.poll(() => getComputedStyle(field.get('[data-input-tag]').element).cursor).toBe('grab')
  await page.getByText('Alpha', { exact: true }).dropTo(page.getByText('Gamma', { exact: true }))
  await expect.poll(() => field.emitted('change')?.at(-1)).toEqual([
    ['Beta', 'Gamma', 'Alpha'],
  ])
  expect(field.emitted('dragTag')).toEqual([
    [0, 2, 'after'],
  ])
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
