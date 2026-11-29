import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import MotionIcon from '../MotionIcon.vue'

it.each(['brand', 'random'] as const)('animates the %s glyph on pointer entry and clears transforms after leaving', async (variant) => {
  const icon = mount(MotionIcon, { attachTo: document.body, props: { as: 'i', variant }, slots: { default: 'Brand' } })
  expect(icon.element.tagName).toBe('I')
  expect(icon.text()).toBe('Brand')
  await icon.trigger('pointerenter', { pointerType: 'mouse' })
  await expect.poll(() => icon.element.style.transform || icon.get('span').element.style.transform).not.toBe('')
  await icon.trigger('pointerleave', { pointerType: 'mouse' })
  await expect.poll(() => [icon.element.style.transform, icon.get('span').element.style.transform]).toEqual(['', ''])
})

it('respects the reduced-motion preference on pointer entry and exit', async () => {
  const matchMedia = window.matchMedia.bind(window)
  const preference = vi.spyOn(window, 'matchMedia').mockImplementation(query =>
    matchMedia(query === '(prefers-reduced-motion: reduce)' ? 'all' : query),
  )
  try {
    const icon = mount(MotionIcon, { attachTo: document.body, props: { variant: 'brand' } })
    await icon.trigger('pointerenter', { pointerType: 'mouse' })
    await new Promise(requestAnimationFrame)
    expect(icon.element.style.transform).toBe('')
    expect(icon.get('span').element.style.transform).toBe('')
    await icon.trigger('pointerleave', { pointerType: 'mouse' })
    expect(icon.element.style.transform).toBe('')
    expect(preference).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  }
  finally {
    preference.mockRestore()
  }
})
