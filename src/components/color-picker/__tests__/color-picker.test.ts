import { DOMWrapper, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import ColorPicker from '../ColorPicker.vue'

it.each([false, true])('validates a draft and confirms hex input with alpha mode %s', async (showAlpha) => {
  const field = mount(ColorPicker, {
    props: {
      modelValue: '#102030',
      showAlpha,
      popperClass: 'palette',
      predefine: ['#AABBCC'],
    },
    attachTo: document.body,
  })
  await nextTick()
  await field.get('button').trigger('click')
  const panel = new DOMWrapper(document.body).get('.z-popover__panel.palette')
  const input = panel.get('input')
  await input.setValue('invalid')
  expect(panel.findAll('button').at(-1)!.element.disabled).toBe(true)
  expect(field.emitted('change')).toBeUndefined()
  expect(panel.get('.z-color-picker__panel .z-color-picker__error').attributes('id')).toBe(input.attributes('aria-describedby'))
  await panel.get('button[aria-label="#AABBCC"]').trigger('click')
  expect(panel.get('.z-color-picker__preset.is-selected').attributes('aria-checked')).toBe('true')
  expect(panel.find('.z-color-picker__error').exists()).toBe(false)
  expect(field.emitted('change')).toBeUndefined()
  const hex = showAlpha ? '#AABBCC80' : '#AABBCC'
  await input.setValue(showAlpha ? 'rgba(170, 187, 204, 0.5)' : hex)
  await input.trigger('keydown', { key: 'Enter', isComposing: true })
  await input.trigger('keydown', { key: 'Enter', keyCode: 229 })
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    [hex],
  ])
})

it('keeps a disabled picker closed', async () => {
  const field = mount(ColorPicker, {
    props: { modelValue: '#123456', disabled: true },
  })
  await field.get('button').trigger('click')
  expect(field.find('input').exists()).toBe(false)
})

it('edits saturation, hue and opacity by keyboard before committing', async () => {
  const field = mount(ColorPicker, {
    props: { modelValue: '#FF0000FF', showAlpha: true },
    attachTo: document.body,
  })
  await nextTick()
  await field.get('button').trigger('click')
  const panel = new DOMWrapper(document.body).get('.z-popover__panel')
  const [saturation, hue, opacity] = panel.findAll('[role=slider]')
  await saturation!.trigger('keydown', { key: 'ArrowLeft', shiftKey: true })
  await hue!.trigger('keydown', { key: 'ArrowRight', shiftKey: true })
  await opacity!.trigger('keydown', { key: 'ArrowLeft', shiftKey: true })
  expect(saturation!.attributes('aria-valuenow')).toBe('95')
  expect(hue!.attributes('aria-valuenow')).toBe('10')
  expect(opacity!.attributes('aria-valuenow')).toBe('90')
  expect(field.emitted('change')).toBeUndefined()
  await panel.get('input').trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    ['#FF350DE6'],
  ])
})

it('starts in HEX mode and updates alpha and predefined colors without committing', async () => {
  const field = mount(ColorPicker, {
    props: { modelValue: '#102030' },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  await field.get('button').trigger('click')
  expect(field.findAll('[role=slider]')).toHaveLength(2)
  expect(field.find('[role=radiogroup]').exists()).toBe(false)
  await field.setProps({
    showAlpha: true,
    predefine: ['#112233'],
  })
  expect(field.findAll('[role=slider]')).toHaveLength(3)
  expect(field.get('.z-color-picker__alpha').attributes('role')).toBe('slider')
  expect(field.get('input').element.value).toContain('rgba')
  expect(field.get('[role=radio]').attributes('aria-label')).toBe('#112233')
  expect(field.emitted('change')).toBeUndefined()
})
