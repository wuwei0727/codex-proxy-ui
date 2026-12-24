import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import Dialog from '../Dialog.vue'

it('links title and description, supports a footer, and honors an asynchronous close guard', async () => {
  let allowed = false
  const dialog = mount(Dialog, {
    props: {
      title: 'Details',
      description: 'Review changes',
      modelValue: true,
      beforeClose: async () => allowed,
    },
    global: {
      stubs: { teleport: true },
    },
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
  expect(dialog.emitted('update:modelValue')).toEqual([
    [false],
  ])
})

it('can disable the backdrop action and hide the close button', async () => {
  const dialog = mount(Dialog, {
    props: {
      title: 'Busy',
      modelValue: true,
      showClose: false,
      closeOnClickModal: false,
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  expect(dialog.get('[role=presentation] > button').attributes('disabled')).toBeDefined()
  expect(dialog.get('[role=dialog]').find('button').exists()).toBe(false)
})

it('使用指定挂载点、分区类和关闭图标', async () => {
  const target = document.createElement('div')
  const dialog = mount(Dialog, {
    attrs: { class: 'settings' },
    props: {
      modelValue: true,
      title: 'Title',
      appendTo: target,
      zIndex: 2800,
      modalClass: 'mask',
      headerClass: 'heading',
      bodyClass: 'content',
      footerClass: 'actions',
      closeIcon: () => 'exit',
    },
    slots: { default: 'Body', footer: 'OK' },
  })
  await nextTick()
  expect(target.querySelector<HTMLElement>('.z-dialog__overlay.mask')?.style.zIndex).toBe('2800')
  const panel = target.querySelector('.z-dialog.settings[role=dialog]')!
  expect(panel.matches('.is-open.is-draggable')).toBe(true)
  expect(panel.classList[0]).toBe('z-dialog')
  expect(panel.querySelector('.content')?.classList[0]).toBe('z-dialog__body')
  expect(panel.querySelector('.z-dialog__header.heading button.z-dialog__close')?.textContent).toBe('exit')
  expect(panel.querySelector('.z-dialog__body.content')?.textContent).toContain('Body')
  expect(panel.querySelector('.z-dialog__footer.actions')?.textContent).toBe('OK')
  await dialog.setProps({ fullscreen: true })
  expect(panel.classList.contains('is-fullscreen')).toBe(true)
  expect(panel.classList.contains('is-draggable')).toBe(false)
  dialog.unmount()
  expect(target.childElementCount).toBe(0)
})
