import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Button from '../../button/Button.vue'
import Drawer from '../../drawer/Drawer.vue'
import Popover from '../../popover/Popover.vue'
import Scrollbar from '../../scrollbar/Scrollbar.vue'
import Select from '../../select/Select.vue'
import Dialog from '../Dialog.vue'
import '../../../styles/index.css'

it.each([Dialog, Drawer])('外部关闭保留内容的面板时同步关闭子浮层，重开保留草稿', async (Modal: Component) => {
  applyTheme(document.documentElement, createTheme())
  const open = ref(true)
  const visible: boolean[] = []
  mount(defineComponent({
    setup: () => () => h(Modal, { modelValue: open.value, title: 'Edit' }, {
      default: () => [
        h('input', { 'aria-label': 'Draft' }),
        h(Select, {
          modelValue: undefined,
          options: [
            { value: 'a', label: 'A' },
          ],
          onVisibleChange: (value: boolean) => visible.push(value),
        }),
        h(Popover, {}, {
          reference: () => h('button', 'Help'),
          default: () => h('span', 'Details'),
        }),
      ],
    }),
  }), {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
  const draft = page.getByRole('textbox', { name: 'Draft' })
  await draft.fill('unsaved')
  const select = page.getByRole('combobox')
  await select.click()
  await expect.element(page.getByRole('option')).toBeVisible()
  open.value = false
  await expect.element(page.getByRole('option')).not.toBeInTheDocument()
  expect(visible).toEqual([true, false])
  open.value = true
  await expect.element(select).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('button', { name: 'Help' }).click()
  await expect.element(page.getByText('Details')).toBeVisible()
  open.value = false
  await expect.element(page.getByText('Details')).not.toBeInTheDocument()
  open.value = true
  await expect.element(draft).toHaveValue('unsaved')
})

it.each(['default', 'soft'] as const)('%s 弹窗的遮罩和面板整体淡入淡出，底色和模糊保持不变', async (preset) => {
  applyTheme(document.documentElement, createTheme({ preset }))
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Settings', modelValue: true },
    global: {
      stubs: { transition: false },
    },
  })
  await dialog.vm.$nextTick()
  const panel = page.getByRole('dialog').element()
  const overlay = panel.parentElement!
  const background = getComputedStyle(overlay).backgroundColor
  const blur = getComputedStyle(overlay).getPropertyValue('--z-modal-mask-filter').trim()
  if (preset === 'soft')
    expect(blur).toMatch(/^blur\(/)
  for (const event of ['opened', 'closed']) {
    if (event === 'closed')
      await dialog.setProps({ modelValue: false })

    const transitions = await new Promise<CSSTransition[]>((resolve) => {
      function onRun(e: TransitionEvent) {
        if (e.target !== overlay)
          return
        overlay.removeEventListener('transitionrun', onRun)
        resolve([overlay, ...overlay.children].flatMap(element => element.getAnimations()).filter(animation => animation instanceof CSSTransition))
      }
      overlay.addEventListener('transitionrun', onRun)
    })
    await Promise.all(transitions.map(animation => animation.ready))
    expect(getComputedStyle(overlay).backgroundColor).toBe(background)
    expect(getComputedStyle(overlay).backdropFilter).toBe(blur)
    expect(transitions.map(animation => animation.transitionProperty)).toEqual(['opacity', 'transform'])
    const [first] = transitions
    for (const animation of transitions) {
      expect(animation.startTime).toBe(first!.startTime)
      expect(animation.effect?.getTiming()).toMatchObject({ duration: 200, delay: 0, easing: first!.effect?.getTiming().easing })
    }
    await expect.poll(() => dialog.emitted(event)?.length).toBe(1)
  }
})

it('弹窗保持语义层级，业务工具类可以覆盖头部间距和全屏圆角', async () => {
  const dialog = mount(Dialog, {
    attachTo: document.body,
    attrs: { class: 'rounded-full' },
    props: {
      title: 'Settings',
      modelValue: true,
      headerClass: 'p-0',
      fullscreen: true,
    },
    slots: { default: 'Body', footer: 'Actions' },
  })
  await dialog.vm.$nextTick()
  const panel = page.getByRole('dialog').element()
  const header = panel.querySelector('.z-dialog__header')!
  expect(header.querySelector('.z-dialog__heading > .z-dialog__title')?.textContent).toBe('Settings')
  expect(panel.querySelector('.z-dialog__body .z-dialog__content')?.textContent).toBe('Body')
  expect(panel.querySelector('.z-dialog__body + .z-dialog__footer')?.textContent).toBe('Actions')
  expect(getComputedStyle(header).paddingTop).toBe('0px')
  expect(getComputedStyle(panel).borderTopLeftRadius).not.toBe('0px')
  await dialog.setProps({ headerClass: undefined })
  expect(getComputedStyle(header).paddingTop).not.toBe('0px')
  expect(getComputedStyle(header).paddingBottom).toBe('0px')
})

it.each([
  [960, 720, 0],
  [375, 320, 0],
  [960, 720, 52],
])('keeps custom scroll content inside the dialog at %s × %s with a %spx top inset', async (width, height, inset) => {
  await page.viewport(width, height)
  if (inset)
    document.body.style.setProperty('--z-modal-inset-top', `${inset}px`)
  const column = { display: 'flex', flexDirection: 'column', minHeight: 0 }
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Configuration', modelValue: true, bodyScrollable: false },
    slots: {
      default: () => h('div', { style: column }, [
        h('button', {
          style: { flexShrink: 0 },
        }, 'WS'),
        h('section', { style: column }, [
          h('header', {
            style: { flexShrink: 0 },
          }, [
            h('code', '~/.codex/config.toml'),
            h('button', 'Copy'),
          ]),
          h(Scrollbar, {
            'maxHeight': '34rem',
            'style': column,
            'role': 'region',
            'aria-label': 'Code',
          }, {
            default: () => Array.from({ length: 100 }, (_, index) => h('div', `Line ${index + 1}`)),
          }),
        ]),
      ]),
      footer: () => h('button', 'Done'),
    },
  })
  try {
    const panel = page.getByRole('dialog', { name: 'Configuration' })
    const code = page.getByRole('region', { name: 'Code' })
    await expect.element(code).toBeVisible()
    const bounds = panel.element().getBoundingClientRect()
    expect(bounds.top).toBeGreaterThan(inset)
    expect(bounds.top - inset).toBeCloseTo(height - bounds.bottom)
    const scrollables = [
      ...panel.element().querySelectorAll<HTMLElement>('*'),
    ]
      .filter(element => ['auto', 'scroll'].includes(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 1)
    expect(scrollables).toHaveLength(1)
    expect(code.element().contains(scrollables[0]!)).toBe(true)

    const controls = ['WS', 'Copy', 'Done'].map(name => page.getByRole('button', { name, exact: true }))
    const positions = controls.map(control => control.element().getBoundingClientRect().y)
    await code.wheel({
      delta: { y: 10000 },
    })
    await expect.poll(() => scrollables[0]!.scrollTop).toBeGreaterThan(0)
    const lastLine = page.getByText('Line 100', { exact: true }).element().getBoundingClientRect()
    const viewport = code.element().getBoundingClientRect()
    expect(lastLine.bottom).toBeLessThanOrEqual(viewport.bottom + 1)
    expect(lastLine.top).toBeGreaterThanOrEqual(viewport.top)
    controls.forEach((control, index) => {
      const bounds = control.element().getBoundingClientRect()
      expect(bounds.y).toBe(positions[index])
      expect(bounds.top).toBeGreaterThanOrEqual(0)
      expect(bounds.bottom).toBeLessThanOrEqual(height)
    })
  }
  finally {
    document.body.style.removeProperty('--z-modal-inset-top')
    dialog.unmount()
    await page.viewport(1280, 720)
  }
})

it('keeps the page locked when the first dialog is unmounted before the second', async () => {
  const originalOverflow = document.body.style.overflow
  const showFirst = ref(true)
  const host = mount({
    setup: () => () => [
      showFirst.value
        ? h(Dialog, { title: 'First', modelValue: true, key: 'first' })
        : null,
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
        h('button', {
          onClick: () => { open.value = true },
        }, 'Open settings'),
        h(Dialog, {
          'title': 'Settings',
          'modelValue': open.value,
          'onUpdate:modelValue': (value: boolean) => { open.value = value },
        }, {
          default: () => [
            h('button', 'First'),
            h('button', 'Last'),
          ],
        }),
      ])
    },
  })
  mount(Host, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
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

it('按 Esc 先关闭帮助或下拉菜单，保留弹窗草稿并遵守弹窗关闭配置', async () => {
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Edit', modelValue: true, destroyOnClose: true },
    slots: {
      default: () => [
        h('input', { 'aria-label': 'Draft' }),
        h(Popover, {
          trigger: ['hover', 'click'],
        }, {
          reference: () => h('button', 'Help'),
          default: () => h('button', 'Details'),
        }),
        h(Select, {
          modelValue: 'one',
          options: [
            { label: 'One', value: 'one' },
          ],
        }),
      ],
    },
    global: {
      stubs: { transition: false },
    },
  })
  const draft = page.getByRole('textbox', { name: 'Draft' })
  const help = page.getByRole('button', { name: 'Help' })
  const details = page.getByRole('button', { name: 'Details' })
  await draft.fill('unsaved')
  await help.click()
  await expect.element(details).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(details).not.toBeInTheDocument()
  await expect.element(draft).toHaveValue('unsaved')
  await expect.element(help).toHaveFocus()

  const select = page.getByRole('combobox')
  await select.click()
  await expect.element(select).toHaveAttribute('aria-expanded', 'true')
  await userEvent.keyboard('{Escape}')
  await expect.element(select).toHaveAttribute('aria-expanded', 'false')
  await dialog.setProps({ closeOnPressEscape: false })
  await userEvent.keyboard('{Escape}')
  await expect.element(draft).toHaveValue('unsaved')
  await dialog.setProps({ closeOnPressEscape: true })
  await userEvent.keyboard('{Escape}')
  await expect.element(draft).not.toBeInTheDocument()
})

it.each(['loading', 'removed'])('保存按钮失焦后键盘仍在弹窗内操作 (%s)', async (state) => {
  const busy = ref(false)
  mount(Dialog, {
    attachTo: document.body,
    props: {
      title: 'Edit',
      modelValue: true,
      showClose: false,
      bodyScrollable: false,
    },
    slots: {
      default: () => h('input', { 'aria-label': 'Draft', 'disabled': busy.value }),
      footer: () => busy.value && state === 'removed'
        ? null
        : h(Button, {
            loading: busy.value,
            onClick: () => { busy.value = true },
          }, () => 'Save'),
    },
  })
  const draft = page.getByRole('textbox', { name: 'Draft' })
  const save = page.getByRole('button', { name: 'Save' })
  await draft.fill('unsaved')
  await userEvent.keyboard('{Tab}')
  await expect.element(save).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('dialog')).toHaveFocus()
  busy.value = false
  await expect.element(draft).toBeEnabled()
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.element(save).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  await expect.element(draft).toHaveFocus()
  await expect.element(draft).toHaveValue('unsaved')
})

it('keeps dragging and fullscreen inside the available area when the top inset changes', async () => {
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: {
      title: 'Move',
      width: 180,
      modelValue: true,
      draggable: true,
    },
  })
  const panel = page.getByRole('dialog')
  const heading = page.getByRole('heading', { name: 'Move' })
  await expect.element(heading).toBeVisible()
  function dragBy(dx: number, dy: number) {
    const start = heading.element().getBoundingClientRect()
    const point = {
      isPrimary: true,
      pointerId: 1,
      bubbles: true,
      clientX: start.x,
      clientY: start.y,
    }
    heading.element().dispatchEvent(new PointerEvent('pointerdown', point))
    const end = { ...point, clientX: start.x + dx, clientY: start.y + dy }
    document.dispatchEvent(new PointerEvent('pointermove', end))
    document.dispatchEvent(new PointerEvent('pointerup', end))
  }
  const overlay = panel.element().parentElement!
  overlay.style.setProperty('--z-modal-inset-top', '48px')
  const initial = panel.element().getBoundingClientRect()
  dragBy(20, 12)
  const moved = panel.element().getBoundingClientRect()
  expect(moved.x - initial.x).toBeCloseTo(20)
  expect(moved.y - initial.y).toBeCloseTo(12)
  dragBy(window.innerWidth * 2, window.innerHeight * 2)
  const limit = panel.element().getBoundingClientRect()
  expect(limit.right).toBeLessThanOrEqual(window.innerWidth)
  expect(limit.bottom).toBeLessThanOrEqual(window.innerHeight)
  dragBy(-window.innerWidth * 2, -window.innerHeight * 2)
  expect(panel.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(48)
  overlay.style.setProperty('--z-modal-inset-top', '96px')
  await expect.poll(() => panel.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(96)
  await dialog.setProps({ fullscreen: true })
  await expect.poll(() => panel.element().getBoundingClientRect().top).toBe(96)
  const fullscreen = panel.element().getBoundingClientRect()
  expect(fullscreen.bottom).toBe(window.innerHeight)
  dragBy(-50, -50)
  expect(panel.element().getBoundingClientRect().x).toBe(fullscreen.x)
  expect(panel.element().getBoundingClientRect().y).toBe(fullscreen.y)
})

it('先关闭底层弹窗再交叉重开，最后仍能回到最初的按钮', async () => {
  const open = ref([false, false])
  const host = mount({
    render: () => [
      h('button', 'Open'),
      h(Dialog, { title: 'First', modelValue: open.value[0] }),
      h(Dialog, { title: 'Second', modelValue: open.value[1] }),
    ],
  }, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
  const opener = host.get('button').element
  opener.focus()
  const dialogs = host.findAllComponents(Dialog)
  async function toggle(index: number, visible: boolean) {
    const event = visible ? 'opened' : 'closed'
    const dialog = dialogs[index]!
    const count = dialog.emitted(event)?.length ?? 0
    open.value[index] = visible
    await expect.poll(() => dialog.emitted(event)?.length).toBe(count + 1)
  }
  await toggle(0, true)
  await toggle(1, true)
  await toggle(0, false)
  await toggle(0, true)
  await toggle(0, false)
  expect(page.getByRole('dialog', { name: 'Second' }).element().contains(document.activeElement)).toBe(true)
  await toggle(1, false)
  expect(document.activeElement).toBe(opener)
})

it('keeps scrolling locked until the last dialog closes and restores the body style', async () => {
  const initialStyle = document.body.style.cssText
  const visible = ref(true)
  const host = mount({
    setup: () => () => [
      h(Dialog, { title: 'First', modelValue: true }),
      h(Dialog, { title: 'Second', modelValue: visible.value }),
    ],
  }, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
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
    slots: {
      default: () => h('input', { 'aria-label': 'Draft' }),
    },
    global: {
      stubs: { transition: false },
    },
  })
  await page.getByRole('textbox', { name: 'Draft' }).fill('saved draft')
  await dialog.setProps({ modelValue: false })
  await expect.poll(() => dialog.emitted('closed')?.length).toBe(1)
  await dialog.setProps({ modelValue: true })
  await expect.element(page.getByRole('textbox', { name: 'Draft' })).toHaveValue(destroyOnClose ? '' : 'saved draft')
})
