import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import MotionIcon from '../MotionIcon.vue'

it.each(['brand', 'random'] as const)('animates the %s glyph on pointer entry and clears transforms after leaving', async (variant) => {
  const icon = mount(MotionIcon, {
    attachTo: document.body,
    props: { as: 'i', variant },
    slots: { default: 'Brand' },
  })
  expect(icon.element.tagName).toBe('I')
  expect(icon.classes()).toContain(`z-motion-icon--${variant}`)
  const glyph = icon.get<HTMLSpanElement>('.z-motion-icon__glyph')
  expect(glyph.text()).toBe('Brand')
  await icon.trigger('pointerenter', { pointerType: 'mouse' })
  await expect.poll(() => icon.element.style.transform || glyph.element.style.transform).not.toBe('')
  await icon.trigger('pointerleave', { pointerType: 'mouse' })
  await expect.poll(() => [icon.element.style.transform, glyph.element.style.transform]).toEqual(['', ''])
})

it('keeps the brand pose when re-entering during the return animation', async () => {
  const icon = mount(MotionIcon, {
    attachTo: document.body,
    props: { variant: 'brand' },
  })
  const glyph = icon.get<HTMLSpanElement>('.z-motion-icon__glyph').element
  await icon.trigger('pointerenter')
  await expect.poll(() => glyph.style.willChange).toBe('')
  const pose = new DOMMatrix(glyph.style.transform)
  expect([pose.e, pose.f]).toEqual([-0.5, -1.5])
  expect(Math.hypot(pose.a, pose.b)).toBeCloseTo(1.24)
  expect(Math.atan2(pose.b, pose.a) * 180 / Math.PI).toBeCloseTo(-2)
  await icon.trigger('pointerleave')
  await new Promise(requestAnimationFrame)
  const before = glyph.style.transform
  await icon.trigger('pointerenter')
  expect(glyph.style.transform).toBe(before)
  await expect.poll(() => glyph.style.willChange).toBe('')
  expect(new DOMMatrix(glyph.style.transform).e).toBe(-0.5)
})

it('respects the reduced-motion preference on pointer entry and exit', async () => {
  const matchMedia = window.matchMedia.bind(window)
  const preference = vi.spyOn(window, 'matchMedia').mockImplementation(query =>
    matchMedia(query === '(prefers-reduced-motion: reduce)'
      ? 'all'
      : query),
  )
  try {
    const icon = mount(MotionIcon, {
      attachTo: document.body,
      props: { variant: 'brand' },
    })
    await icon.trigger('pointerenter', { pointerType: 'mouse' })
    await new Promise(requestAnimationFrame)
    expect(icon.element.style.transform).toBe('')
    expect(icon.get<HTMLSpanElement>('.z-motion-icon__glyph').element.style.transform).toBe('')
    await icon.trigger('pointerleave', { pointerType: 'mouse' })
    expect(icon.element.style.transform).toBe('')
    expect(preference).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  }
  finally {
    preference.mockRestore()
  }
})
