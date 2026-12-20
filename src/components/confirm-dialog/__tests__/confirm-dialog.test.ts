import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import ConfirmDialog from '../ConfirmDialog.vue'

it('reports confirmation without dismissing, and cancels through the dialog', async () => {
  const dialog = mount(ConfirmDialog, {
    props: {
      title: 'Delete?',
      modelValue: true,
      confirmText: 'Delete',
      cancelText: 'Keep',
      destructive: true,
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await dialog.vm.$nextTick()
  const button = (label: string) => dialog.get('[role=alertdialog]').findAll('button').find(item => item.text() === label)!
  await button('Delete').trigger('click')
  expect(dialog.emitted('confirm')).toEqual([[]])
  expect(dialog.emitted('update:modelValue')).toBeUndefined()
  await dialog.setProps({ loading: true })
  expect(button('Delete').element.disabled).toBe(true)
  expect(button('Keep').element.disabled).toBe(true)
  expect(dialog.find('header button').exists()).toBe(false)
  await dialog.get('[role=presentation] > button').trigger('click')
  await dialog.get('[role=alertdialog]').trigger('keydown', { key: 'Escape' })
  expect(dialog.emitted('close')).toBeUndefined()
  await dialog.setProps({ loading: false, confirmDisabled: true })
  expect(button('Delete').element.disabled).toBe(true)
  await button('Keep').trigger('click')
  expect(dialog.emitted('cancel')).toHaveLength(1)
  expect(dialog.emitted('update:modelValue')).toEqual([
    [false],
  ])
})
