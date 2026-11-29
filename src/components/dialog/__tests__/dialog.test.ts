import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import Dialog from '../Dialog.vue'

it('links title and description, supports a footer, and honors an asynchronous close guard', async () => {
  let allowed = false
  const dialog = mount(Dialog, {
    props: { title: 'Details', description: 'Review changes', modelValue: true, beforeClose: async () => allowed },
    global: { stubs: { teleport: true } },
    slots: { default: 'Body', footer: 'Actions' },
  })
  await nextTick()
  const panel = dialog.get('[role=dialog]')
  expect(panel.attributes('aria-modal')).toBe('true')
  expect(dialog.get(`[id="${panel.attributes('aria-labelledby')}"]`).text()).toBe('Details')
  expect(dialog.get(`[id="${panel.attributes('aria-describedby')}"]`).text()).toBe('Review changes')
  expect(panel.text()).toContain('Actions')
  await dialog.vm.close()
  expect(dialog.emitted('update:modelValue')).toBeUndefined()
  allowed = true
  await dialog.vm.close()
  await nextTick()
  expect(dialog.emitted('update:modelValue')).toEqual([[false]])
})

it('can disable the backdrop action and hide the close button', async () => {
  const dialog = mount(Dialog, { props: { title: 'Busy', modelValue: true, showClose: false, closeOnClickModal: false }, global: { stubs: { teleport: true } } })
  await nextTick()
  expect(dialog.get('[role=presentation] > button').attributes('disabled')).toBeDefined()
  expect(dialog.get('[role=dialog]').find('button').exists()).toBe(false)
})
