import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import InputTag from '../InputTag.vue'

it('commits whole tags, ignores IME confirmation and enforces the item limit', async () => {
  const field = mount(InputTag, {
    props: { modelValue: [], max: 1 },
  })
  const input = field.get('input')
  await input.setValue('  one, two  ')
  await input.trigger('keydown', { key: 'Enter', isComposing: true })
  expect(field.emitted('addTag')).toBeUndefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('addTag')).toEqual([
    ['one, two'],
  ])
  await field.setProps({
    modelValue: ['one, two'],
  })
  await input.setValue('extra')
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('addTag')).toHaveLength(1)
})

it('supports Space, backspace removal and clearing both draft and tags', async () => {
  const field = mount(InputTag, {
    props: {
      modelValue: ['first'],
      trigger: 'Space',
      clearable: true,
    },
  })
  const input = field.get('input')
  await input.setValue('second')
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('addTag')).toBeUndefined()
  await input.trigger('keydown', { key: ' ' })
  expect(field.emitted('change')).toEqual([
    [
      ['first', 'second'],
    ],
  ])
  await field.setProps({
    modelValue: ['first', 'second'],
  })
  await input.trigger('keydown', { key: 'Backspace' })
  expect(field.emitted('removeTag')).toEqual([
    ['second', 1],
  ])
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([[]])
})

it('commits on leaving the field only when saveOnBlur is enabled', async () => {
  const field = mount(InputTag, {
    props: { modelValue: [], saveOnBlur: true },
  })
  await field.get('input').setValue('pending')
  await field.get('input').trigger('focusout')
  expect(field.emitted('addTag')).toEqual([
    ['pending'],
  ])
  await field.setProps({ readonly: true })
  field.vm.clear()
  expect(field.emitted('clear')).toBeUndefined()
})
