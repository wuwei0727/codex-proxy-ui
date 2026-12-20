import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Textarea from '../Textarea.vue'

it('commits composed text once and keeps change separate from input', async () => {
  const field = mount(Textarea, {
    props: { modelValue: '' },
  })
  const input = field.get('textarea')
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

it('forwards rows and native constraints, and clears through its public API', async () => {
  const field = mount(Textarea, {
    props: { modelValue: 'Notes', rows: 5, resize: 'horizontal' },
    attrs: { maxlength: 80 },
  })
  const input = field.get('textarea')
  expect(input.attributes('rows')).toBe('5')
  expect(input.element.maxLength).toBe(80)
  field.vm.clear()
  expect(field.emitted('change')).toEqual([
    [''],
  ])
  await field.setProps({ disabled: true })
  expect(input.element.disabled).toBe(true)
})

it('shows a live count only when a native length limit is set', async () => {
  const field = mount(Textarea, {
    props: { modelValue: '备注', showWordLimit: true },
  })
  expect(field.find('span').exists()).toBe(false)
  await field.setProps({ maxlength: 20 })
  expect(field.get('span').text()).toBe('2 / 20')
  await field.setProps({ modelValue: '' })
  expect(field.get('span').text()).toBe('0 / 20')
})

it('把输入样式和实例引用交给原生文本域', () => {
  const field = mount(Textarea, {
    props: {
      inputStyle: { textAlign: 'right' },
    },
  })
  expect(field.vm.textarea).toBe(field.get('textarea').element)
  expect(field.vm.textarea?.style.textAlign).toBe('right')
  expect(field.vm.isComposing).toBe(false)
})
