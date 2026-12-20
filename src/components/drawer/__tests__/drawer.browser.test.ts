import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import Dialog from '../../dialog/Dialog.vue'
import Drawer from '../Drawer.vue'
import '../../../styles/index.css'

it('从四个方向贴边打开，按轴应用尺寸并限制在可用区域内', async () => {
  const drawer = mount(Drawer, {
    attachTo: document.body,
    props: { title: 'Preview', modelValue: true, appendToBody: true },
    global: {
      stubs: { transition: false },
    },
  })
  const panel = page.getByRole('dialog', { name: 'Preview' })
  await expect.poll(() => drawer.emitted('opened')?.length).toBe(1)
  await Promise.all(panel.element().getAnimations().map(animation => animation.finished))
  const overlay = panel.element().parentElement!
  overlay.style.setProperty('--z-modal-inset-top', '40px')
  const bounds = overlay.getBoundingClientRect()
  expect(bounds.top).toBe(40)
  const rect = () => panel.element().getBoundingClientRect()
  expect(rect().right).toBeCloseTo(bounds.right)
  expect(rect().width).toBeCloseTo(bounds.width * 0.3, 1)
  expect(rect().height).toBe(bounds.height)
  await drawer.setProps({ direction: 'ltr', size: 280 })
  expect(rect().left).toBe(bounds.left)
  expect(rect().width).toBe(280)
  await drawer.setProps({ direction: 'ttb', size: '50%' })
  expect(rect().top).toBe(bounds.top)
  expect(rect().width).toBe(bounds.width)
  expect(rect().height).toBeCloseTo(bounds.height / 2)
  await drawer.setProps({ direction: 'btt', size: '240' })
  expect(rect().bottom).toBe(bounds.bottom)
  expect(rect().height).toBe(240)
  await drawer.setProps({ size: '120%' })
  expect(rect().height).toBe(bounds.height)
})

it('仅在隐藏遮罩并启用穿透时允许点击抽屉外的内容', async () => {
  const drawer = mount(Drawer, {
    attachTo: document.body,
    props: { title: 'Preview', modelValue: true, modalPenetrable: true },
  })
  const panel = page.getByRole('dialog', { name: 'Preview' })
  await expect.element(panel).toBeVisible()
  const coversPage = () => panel.element().parentElement!.contains(document.elementFromPoint(10, 100))
  expect(coversPage()).toBe(true)
  await drawer.setProps({ modal: false })
  expect(coversPage()).toBe(false)
  expect(panel.element().contains(document.elementFromPoint(window.innerWidth - 10, 100))).toBe(true)
  await drawer.setProps({ modalPenetrable: false })
  expect(coversPage()).toBe(true)
})

it('抽屉叠在弹窗上时仅关闭最上层，退场后还原焦点并保留底层滚动锁', async () => {
  const originalOverflow = document.body.style.overflow
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Edit', modelValue: true, showClose: false },
    slots: {
      default: () => h('button', 'Preview'),
    },
  })
  const opener = page.getByRole('button', { name: 'Preview' })
  await opener.click()
  await expect.element(opener).toHaveFocus()
  const drawer = mount(Drawer, {
    attachTo: document.body,
    props: {
      title: 'Details',
      modelValue: true,
      appendToBody: true,
      destroyOnClose: true,
    },
    slots: {
      footer: () => h('button', 'Apply'),
    },
    global: {
      stubs: { transition: false },
    },
  })
  const panel = page.getByRole('dialog', { name: 'Details' })
  await expect.element(panel.getByRole('button', { name: 'Close', exact: true })).toHaveFocus()
  const base = page.getByRole('dialog', { name: 'Edit' })
  expect(Number(panel.element().parentElement!.style.zIndex)).toBeGreaterThan(Number(base.element().parentElement!.style.zIndex))
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.element(page.getByRole('button', { name: 'Apply' })).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect.element(opener).toHaveFocus()
  expect(drawer.emitted('closed')).toHaveLength(1)
  expect(dialog.emitted('close')).toBeUndefined()
  expect(document.body.style.overflow).toBe('hidden')
  dialog.unmount()
  expect(document.body.style.overflow).toBe(originalOverflow)
})

it.each(['ltr', 'rtl', 'ttb', 'btt'] as const)('%s 聚焦首个按钮时保持面板在起始边缘外，入场后贴边', async (direction) => {
  const drawer = mount(Drawer, {
    attachTo: document.body,
    props: {
      direction,
      size: 160,
      appendToBody: true,
      modelValue: true,
    },
    global: {
      stubs: { transition: false },
    },
  })
  await drawer.vm.$nextTick()
  await drawer.vm.$nextTick()
  const panel = page.getByRole('dialog').element()
  const overlay = panel.parentElement!
  expect(panel.contains(document.activeElement)).toBe(true)
  const start = panel.getBoundingClientRect()
  const bounds = overlay.getBoundingClientRect()
  expect([overlay.scrollLeft, overlay.scrollTop]).toEqual([0, 0])
  await expect.poll(() => drawer.emitted('opened')?.length).toBe(1)
  // opened 由遮罩过渡触发，面板位移可能在下一帧才结束。
  await Promise.all(panel.getAnimations().map(animation => animation.finished))
  const end = panel.getBoundingClientRect()
  const expected = {
    ltr: [bounds.left - end.width, bounds.top],
    rtl: [bounds.right, bounds.top],
    ttb: [bounds.left, bounds.top - end.height],
    btt: [bounds.left, bounds.bottom],
  }
  expect([start.left, start.top]).toEqual(expected[direction])
  const side = {
    ltr: 'left',
    rtl: 'right',
    ttb: 'top',
    btt: 'bottom',
  } as const
  expect(end[side[direction]]).toBe(bounds[side[direction]])
})
