import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Input from '../Input.vue'

it('commits composed text once and keeps change separate from input', async () => {
  const field = mount(Input, {
    props: { modelValue: '' },
  })
  const input = field.get('input')
  await input.trigger('compositionstart')
  input.element.value = '文字'
  await input.trigger('input')
  expect(field.emitted('input')).toBeUndefined()
  await input.trigger('compositionend')
  await input.trigger('input')
  expect(field.emitted('input')).toEqual([
    ['文字'],
  ])
  await input.trigger('change')
  expect(field.emitted('change')).toEqual([
    ['文字'],
  ])
})

it('toggles password visibility and clears the field with focus restored', async () => {
  const field = mount(Input, {
    attachTo: document.body,
    props: { modelValue: 'draft', showPassword: true, clearable: true },
    attrs: { class: 'account-secret', name: 'secret' },
    slots: { prefix: 'Prefix', suffix: 'Suffix' },
  })
  const input = field.get('input')
  expect(input.element.type).toBe('password')
  expect(field.element.classList[0]).toBe('z-input')
  expect(field.classes()).toContain('account-secret')
  expect(field.get('.z-input__wrapper .z-input__field').element).toBe(input.element)
  expect(input.attributes('name')).toBe('secret')
  expect(input.classes()).not.toContain('account-secret')
  await field.get('button[aria-label^="Show"]').trigger('click')
  expect(input.element.type).toBe('text')
  expect(field.get('.z-input__password-toggle').attributes('aria-pressed')).toBe('true')
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('clear')).toHaveLength(1)
  expect(field.emitted('update:modelValue')).toEqual([
    [''],
  ])
  expect(document.activeElement).toBe(input.element)
  await field.setProps({ modelValue: 'saved', disabled: true })
  expect(field.find('button[aria-label^="Clear"]').exists()).toBe(false)
  expect(input.element.disabled).toBe(true)
  expect(field.classes()).toContain('is-disabled')
})

it('counts native maxlength units and keeps icon slots and password privacy', async () => {
  const field = mount(Input, {
    props: {
      modelValue: 'A😀',
      showWordLimit: true,
      maxlength: '5',
      prefixIcon: () => 'icon',
      suffixIcon: () => 'end',
    },
    slots: { prefix: 'start' },
  })
  expect(field.get('input').element.maxLength).toBe(5)
  expect(field.text()).toBe('start3 / 5end')
  await field.setProps({ modelValue: '你', maxlength: 4 })
  expect(field.text()).toContain('1 / 4')
  await field.setProps({ showPassword: true })
  expect(field.text()).not.toContain('1 / 4')
})

it('显示格式化文本，向表单提交解析值，密码保持原值', async () => {
  const field = mount(Input, {
    props: {
      modelValue: '12',
      formatter: value => `¥${value}`,
      parser: value => value.replace(/\D/g, ''),
      inputStyle: { textAlign: 'right' },
      clearable: true,
      clearIcon: () => 'reset',
    },
  })
  const input = field.get('input')
  expect(input.element.value).toBe('¥12')
  expect(input.element.style.textAlign).toBe('right')
  expect(field.get('button').text()).toBe('reset')
  await input.setValue('¥123x')
  expect(field.emitted('input')).toEqual([
    ['123'],
  ])
  expect(field.emitted('change')).toEqual([
    ['123'],
  ])
  expect(input.element.value).toBe('¥123')
  await field.setProps({ type: 'password', modelValue: 'abc' })
  expect(input.element.value).toBe('abc')
})
