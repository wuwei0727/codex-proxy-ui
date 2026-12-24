import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Segmented from '../Segmented.vue'

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Gamma' },
]

it('navigates enabled options, wraps at the ends and respects the controlled value', async () => {
  const group = mount(Segmented, {
    props: { modelValue: 'a', options, ariaLabel: 'View' },
  })
  const [first, disabled, last] = group.findAll('button')
  expect(first!.attributes('aria-checked')).toBe('true')
  await first!.trigger('click')
  await disabled!.trigger('click')
  expect(group.emitted('change')).toBeUndefined()
  await first!.trigger('keydown', { key: 'ArrowRight' })
  expect(group.emitted('change')).toEqual([
    ['c'],
  ])
  await group.setProps({ modelValue: 'c' })
  expect(last!.attributes('aria-checked')).toBe('true')
  expect(group.get('.z-segmented__option.is-checked').element).toBe(last!.element)
  await last!.trigger('keydown', { key: 'ArrowRight' })
  expect(group.emitted('update:modelValue')).toEqual([
    ['c'],
    ['a'],
  ])
  await group.setProps({ disabled: true, display: 'icon' })
  expect(first!.attributes('aria-label')).toBe('Alpha')
  expect(group.findAll('button:disabled')).toHaveLength(3)
  expect(group.findAll('.z-segmented__option.is-disabled')).toHaveLength(3)
})
