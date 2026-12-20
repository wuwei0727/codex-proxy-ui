import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Switch from '../Switch.vue'

it('toggles the boolean model and switches between inline and external labels', async () => {
  const field = mount(Switch, {
    props: {
      modelValue: false,
      label: 'Logging',
      activeText: 'On',
      inactiveText: 'Off',
      inlinePrompt: true,
    },
  })
  const input = field.get('input')
  expect(input.attributes('role')).toBe('switch')
  expect(field.text()).toBe('Off')
  await input.setValue(true)
  expect(field.emitted('change')).toEqual([
    [true],
  ])
  await field.setProps({ modelValue: true })
  expect(field.text()).toBe('On')
  await field.setProps({ inlinePrompt: false, disabled: true })
  expect(field.text()).toContain('On')
  expect(field.text()).toContain('Off')
  expect(input.element.disabled).toBe(true)
})

it('prevents a second change while the caller is saving', async () => {
  const field = mount(Switch, {
    attachTo: document.body,
    props: { modelValue: true, loading: true },
  })
  const input = field.get('input')
  expect(input.attributes('aria-busy')).toBe('true')
  input.element.click()
  expect(input.element.checked).toBe(true)
  expect(field.emitted('change')).toBeUndefined()
  await field.setProps({ loading: false })
  input.element.click()
  expect(field.emitted('change')).toEqual([
    [false],
  ])
})

it('确认通过前保持原值并阻止重复切换，拒绝后恢复可操作', async () => {
  let approve!: (allow: boolean) => void
  const approval = new Promise<boolean>((resolve) => {
    approve = resolve
  })
  const field = mount(Switch, {
    props: {
      modelValue: false,
      beforeChange: () => approval,
    },
  })
  const input = field.get('input')
  await input.setValue(true)
  expect(input.element.checked).toBe(false)
  expect(input.element.disabled).toBe(true)
  expect(field.get('label.z-switch').classes()).toEqual(expect.arrayContaining(['is-disabled', 'is-loading']))
  expect(field.get('label.z-switch').classes()).not.toContain('is-checked')
  input.element.click()
  expect(field.emitted('change')).toBeUndefined()
  approve(true)
  await approval
  await field.vm.$nextTick()
  expect(field.emitted('change')).toEqual([
    [true],
  ])
  expect(input.element.disabled).toBe(false)
  expect(field.get('label.z-switch').classes()).not.toContain('is-loading')
  await field.setProps({
    modelValue: true,
    beforeChange: () => Promise.reject(new Error('cancelled')),
  })
  await input.setValue(false)
  await field.vm.$nextTick()
  expect(input.element.checked).toBe(true)
  expect(field.get('label.z-switch').classes()).toContain('is-checked')
  expect(field.emitted('change')).toHaveLength(1)
  await field.setProps({
    beforeChange: () => false,
  })
  await input.setValue(false)
  expect(field.emitted('update:modelValue')).toEqual([
    [true],
  ])
})
