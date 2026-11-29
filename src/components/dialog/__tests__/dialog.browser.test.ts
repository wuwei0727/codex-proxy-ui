import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'
import Dialog from '../Dialog.vue'
import '../../../styles/index.css'

it('keeps the page locked when the first dialog is unmounted before the second', async () => {
  const originalOverflow = document.body.style.overflow
  const showFirst = ref(true)
  const host = mount({
    setup: () => () => [
      showFirst.value ? h(Dialog, { title: 'First', modelValue: true, key: 'first' }) : null,
      h(Dialog, { title: 'Second', modelValue: true, key: 'second' }),
    ],
  }, { attachTo: document.body })
  await expect.element(page.getByRole('dialog', { name: 'Second' })).toBeVisible()
  showFirst.value = false
  await host.vm.$nextTick()
  expect(document.body.style.overflow).toBe('hidden')
  host.unmount()
  expect(document.body.style.overflow).toBe(originalOverflow)
})

it('traps keyboard focus while open and returns focus to the opener after Escape', async () => {
  const Host = defineComponent({
    setup() {
      const open = ref(false)
      return () => h('div', [
        h('button', { onClick: () => { open.value = true } }, 'Open settings'),
        h(Dialog, { 'title': 'Settings', 'modelValue': open.value, 'onUpdate:modelValue': (value: boolean) => { open.value = value } }, {
          default: () => [h('button', 'First'), h('button', 'Last')],
        }),
      ])
    },
  })
  mount(Host, { attachTo: document.body, global: { stubs: { transition: false } } })
  const opener = page.getByRole('button', { name: 'Open settings' })
  await opener.click()
  const first = page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true })
  const last = page.getByRole('button', { name: 'Last' })
  await expect.element(first).toHaveFocus()
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.element(last).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  await expect.element(first).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect.element(opener).toHaveFocus()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

it('drags by the heading, clamps to the viewport and ignores drag in fullscreen mode', async () => {
  const dialog = mount(Dialog, { attachTo: document.body, props: { title: 'Move', width: 180, modelValue: true, draggable: true } })
  const panel = page.getByRole('dialog')
  const heading = page.getByRole('heading', { name: 'Move' })
  await expect.element(heading).toBeVisible()
  function dragBy(dx: number, dy: number) {
    const start = heading.element().getBoundingClientRect()
    const point = { isPrimary: true, pointerId: 1, bubbles: true, clientX: start.x, clientY: start.y }
    heading.element().dispatchEvent(new PointerEvent('pointerdown', point))
    const end = { ...point, clientX: start.x + dx, clientY: start.y + dy }
    document.dispatchEvent(new PointerEvent('pointermove', end))
    document.dispatchEvent(new PointerEvent('pointerup', end))
  }
  const initial = panel.element().getBoundingClientRect()
  dragBy(20, 12)
  const moved = panel.element().getBoundingClientRect()
  expect(moved.x - initial.x).toBeCloseTo(20)
  expect(moved.y - initial.y).toBeCloseTo(12)
  dragBy(window.innerWidth * 2, window.innerHeight * 2)
  const limit = panel.element().getBoundingClientRect()
  expect(limit.right).toBeLessThanOrEqual(window.innerWidth)
  expect(limit.bottom).toBeLessThanOrEqual(window.innerHeight)
  await dialog.setProps({ fullscreen: true })
  const fullscreen = panel.element().getBoundingClientRect()
  dragBy(-50, -50)
  expect(panel.element().getBoundingClientRect().x).toBe(fullscreen.x)
})

it('keeps scrolling locked until the last dialog closes and restores the body style', async () => {
  const initialStyle = document.body.style.cssText
  const visible = ref(true)
  const host = mount({
    setup: () => () => [
      h(Dialog, { title: 'First', modelValue: true }),
      h(Dialog, { title: 'Second', modelValue: visible.value }),
    ],
  }, { attachTo: document.body, global: { stubs: { transition: false } } })
  const second = host.findAllComponents(Dialog)[1]!
  await expect.element(page.getByRole('dialog', { name: 'Second' })).toBeVisible()
  expect(document.body.style.overflow).toBe('hidden')
  visible.value = false
  await expect.poll(() => second.emitted('closed')?.length).toBe(1)
  expect(document.body.style.overflow).toBe('hidden')
  host.unmount()
  expect(document.body.style.cssText).toBe(initialStyle)
})

it.each([false, true])('preserves child state only when destroyOnClose is false (%s)', async (destroyOnClose) => {
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Edit', modelValue: true, destroyOnClose },
    slots: { default: () => h('input', { 'aria-label': 'Draft' }) },
    global: { stubs: { transition: false } },
  })
  await page.getByRole('textbox', { name: 'Draft' }).fill('saved draft')
  await dialog.setProps({ modelValue: false })
  await expect.poll(() => dialog.emitted('closed')?.length).toBe(1)
  await dialog.setProps({ modelValue: true })
  await expect.element(page.getByRole('textbox', { name: 'Draft' })).toHaveValue(destroyOnClose ? '' : 'saved draft')
})
