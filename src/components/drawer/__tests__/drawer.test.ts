import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Drawer from '../Drawer.vue'

it('按需挂载，支持自定义标题、页脚和退场销毁', async () => {
  const target = document.createElement('div')
  const drawer = mount(Drawer, {
    attrs: { class: 'details' },
    props: {
      appendTo: target,
      destroyOnClose: true,
      modalClass: 'mask',
      headerClass: { heading: true },
      bodyClass: ['content'],
      footerClass: 'actions',
      zIndex: 3100,
      showClose: false,
    },
    slots: {
      header: ({ titleId, titleClass, close }) => h('button', { id: titleId, class: titleClass, onClick: close }, 'Details'),
      default: 'Body',
      footer: 'Actions',
    },
  })
  expect(target.querySelector('[role=dialog]')).toBeNull()
  await drawer.setProps({ modelValue: true })
  const panel = target.querySelector<HTMLElement>('[role=dialog]')!
  const title = target.querySelector<HTMLButtonElement>('.z-drawer__header.heading button.z-drawer__title')!
  expect(panel.matches('.z-drawer.z-drawer--rtl.details')).toBe(true)
  expect(panel.style.width).toBe('30%')
  expect(panel.getAttribute('aria-labelledby')).toBe(title.id)
  expect(target.querySelector<HTMLElement>('.z-drawer__overlay.mask')?.style.zIndex).toBe('3100')
  expect(panel.querySelector('.z-drawer__body.content')?.textContent).toBe('Body')
  expect(panel.querySelector('.z-drawer__footer.actions')?.textContent).toBe('Actions')
  title.click()
  await nextTick()
  expect(drawer.emitted('update:modelValue')).toEqual([
    [false],
  ])
  expect(target.querySelector('[role=dialog]')).toBeNull()
})

it('遮罩、Esc 和实例关闭遵守回调，重新打开后忽略上次的回调', async () => {
  const beforeClose = vi.fn<(done: (cancel?: boolean) => void) => void>()
  const drawer = mount(Drawer, {
    props: { title: 'Settings', modelValue: true, beforeClose },
  })
  await nextTick()
  await drawer.get('[role=presentation] > button').trigger('click')
  await drawer.get('[role=dialog]').trigger('keydown', { key: 'Escape' })
  drawer.vm.handleClose()
  expect(beforeClose).toHaveBeenCalledOnce()
  const cancel = beforeClose.mock.calls[0]![0]
  cancel(true)
  cancel()
  expect(drawer.emitted('close')).toBeUndefined()
  await drawer.get('[role=dialog]').trigger('keydown', { key: 'Escape' })
  const stale = beforeClose.mock.calls[1]![0]
  await drawer.setProps({ modelValue: false })
  await drawer.setProps({ modelValue: true })
  stale()
  expect(drawer.emitted('close')).toHaveLength(1)
  expect(drawer.emitted('update:modelValue')).toBeUndefined()
  drawer.vm.handleClose()
  beforeClose.mock.calls[2]![0]()
  await nextTick()
  expect(drawer.emitted('update:modelValue')).toEqual([
    [false],
  ])
})

it('可分别关闭遮罩、标题和滚动锁，保留无障碍名称', async () => {
  const overflow = document.body.style.overflow
  const drawer = mount(Drawer, {
    props: {
      title: 'Preview',
      modelValue: true,
      withHeader: false,
      lockScroll: false,
      closeOnClickModal: false,
      closeOnPressEscape: false,
    },
  })
  await nextTick()
  expect(document.body.style.overflow).toBe(overflow)
  expect(drawer.get('[role=dialog]').attributes('aria-label')).toBe('Preview')
  expect(drawer.find('header').exists()).toBe(false)
  expect(drawer.get('[role=presentation] > button').attributes('disabled')).toBeDefined()
  await drawer.get('[role=dialog]').trigger('keydown', { key: 'Escape' })
  expect(drawer.emitted('close')).toBeUndefined()
  await drawer.setProps({ modal: false, lockScroll: true })
  expect(drawer.find('[role=presentation] > button').exists()).toBe(false)
  expect(document.body.style.overflow).toBe('hidden')
  drawer.unmount()
  expect(document.body.style.overflow).toBe(overflow)
})
