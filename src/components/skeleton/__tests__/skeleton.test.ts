import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Skeleton from '../Skeleton.vue'

it.each(['block', 'text', 'circle'] as const)('renders the %s placeholder with optional motion', async (shape) => {
  const skeleton = mount(Skeleton, {
    props: { as: 'div', shape },
  })
  expect(skeleton.element.tagName).toBe('DIV')
  expect(skeleton.classes()).toContain(shape === 'block'
    ? 'rounded-z'
    : 'rounded-full')
  expect(skeleton.classes()).toEqual(expect.arrayContaining([`z-skeleton--${shape}`, 'is-animated', 'motion-safe:animate-z-skeleton']))
  await skeleton.setProps({ animated: false })
  expect(skeleton.classes()).not.toContain('is-animated')
  expect(skeleton.classes()).not.toContain('motion-safe:animate-z-skeleton')
})
