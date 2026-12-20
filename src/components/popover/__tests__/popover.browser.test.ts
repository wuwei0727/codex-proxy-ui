import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import Popover from '../Popover.vue'
import '../../../styles/index.css'

it.each([
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const)(
  'aims the %s arrow at a small trigger while preserving edge alignment without an arrow',
  async (placement) => {
    const host = mount(Popover, {
      attachTo: document.body,
      attrs: { style: 'position: fixed; left: 50%; top: 50%' },
      props: { placement, role: 'dialog' },
      slots: {
        reference: () => h('button', { style: 'width: 12px; height: 16px' }, '!'),
        default: () => h('div', { style: 'width: 120px' }, 'Help'),
      },
    })
    const button = page.getByRole('button', { name: '!' })
    await button.click()
    const dialog = page.getByRole('dialog')
    await expect.element(dialog).toHaveAttribute('data-z-placement', placement)
    const trigger = button.element().getBoundingClientRect()
    await expect.poll(() => {
      const arrow = dialog.element().querySelector(':scope > span')!.getBoundingClientRect()
      return arrow.left + arrow.width / 2
    }).toBeCloseTo(trigger.left + trigger.width / 2, 0)

    await host.setProps({ showArrow: false })
    const edge = placement.endsWith('start')
      ? 'left'
      : 'right'
    await expect.poll(() => dialog.element().getBoundingClientRect()[edge]).toBeCloseTo(trigger[edge], 0)
  },
)

it('uses a side placement when the viewport edge leaves no room for the arrow above or below', async () => {
  mount(Popover, {
    attachTo: document.body,
    attrs: { style: 'position: fixed; left: 8px; top: 50%' },
    props: { placement: 'top-start', role: 'dialog' },
    slots: {
      reference: () => h('button', { style: 'width: 16px; height: 16px' }, '!'),
      default: () => h('div', { style: 'width: 120px' }, 'Help'),
    },
  })
  const button = page.getByRole('button', { name: '!' })
  await button.click()
  const dialog = page.getByRole('dialog')
  await expect.element(dialog).toHaveAttribute('data-z-placement', 'right')
  const trigger = button.element().getBoundingClientRect()
  await expect.poll(() => {
    const arrow = dialog.element().querySelector(':scope > span')!.getBoundingClientRect()
    return arrow.top + arrow.height / 2
  }).toBeCloseTo(trigger.top + trigger.height / 2, 0)
})

it('keeps the teleported panel open during interaction and dismisses on outside click', async () => {
  mount({
    render: () => h('div', [
      h('button', 'Outside'),
      h(Popover, { role: 'dialog' }, {
        reference: () => h('button', 'Details'),
        default: () => h('button', 'Inside'),
      }),
    ]),
  }, { attachTo: document.body })
  await page.getByRole('button', { name: 'Details' }).click()
  await page.getByRole('button', { name: 'Inside' }).click()
  await expect.element(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Outside' }).click()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

it('嵌套浮层每次 Esc 只关闭一层并归还焦点', async () => {
  mount(Popover, {
    attachTo: document.body,
    slots: {
      reference: () => h('button', 'Open'),
      default: () => h(Popover, {}, {
        reference: () => h('button', 'More'),
        default: () => h('button', 'Action'),
      }),
    },
  })
  const open = page.getByRole('button', { name: 'Open' })
  const more = page.getByRole('button', { name: 'More' })
  const action = page.getByRole('button', { name: 'Action' })
  await open.click()
  await more.click()
  await expect.element(action).toBeVisible()
  action.element().focus()
  await userEvent.keyboard('{Escape}')
  await expect.element(action).not.toBeInTheDocument()
  await expect.element(more).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect.element(open).toHaveFocus()
})

it('opens on hover and closes on leaving the trigger', async () => {
  mount(Popover, {
    attachTo: document.body,
    props: {
      role: 'tooltip',
      trigger: 'hover',
      showAfter: 20,
      hideAfter: 20,
    },
    slots: {
      reference: () => h('button', 'Help'),
      default: () => 'Instructions',
    },
  })
  const button = page.getByRole('button', { name: 'Help' })
  await button.hover()
  await expect.element(page.getByRole('tooltip')).toHaveTextContent('Instructions')
  await button.unhover()
  await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
})

it('滚动触发器所在容器时关闭提示，不跟随已被裁剪的触发器', async () => {
  const host = mount({
    render: () => h('section', { style: 'height: 100px; overflow: auto;' }, [
      h('div', { style: 'height: 600px; padding-top: 40px;' }, [
        h(Popover, { role: 'tooltip', trigger: 'hover', showAfter: 20 }, {
          reference: () => h('button', 'Help'),
          default: () => 'Instructions',
        }),
      ]),
    ]),
  }, { attachTo: document.body })
  await page.getByRole('button', { name: 'Help' }).hover()
  await expect.element(page.getByRole('tooltip')).toBeVisible()
  host.element.scrollTop = 200
  await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
})

it.each([
  ['top-start', 0, -1],
  ['bottom-end', 0, 1],
  ['left-end', -1, 0],
  ['right-start', 1, 0],
  ['bottom', 0, -1],
] as const)('从触发器朝 %s 实际显示的一侧滑入，包括视口边缘翻转', async (placement, x, y) => {
  const flip = placement === 'bottom'
  const host = mount(Popover, {
    attachTo: document.body,
    attrs: { style: `position: fixed; left: 50%; top: ${flip ? 'calc(100% - 30px)' : '50%'}` },
    props: { placement, role: 'dialog' },
    slots: {
      reference: () => h('button', 'Trigger'),
      default: () => h('div', { style: 'height: 48px; width: 80px' }, 'Panel'),
    },
    global: {
      stubs: { transition: false },
    },
  })
  await host.setProps({ modelValue: true })
  await host.vm.$nextTick()
  const panel = page.getByRole('dialog').element()
  expect(panel.getAttribute('data-z-placement')).toBe(flip ? 'top' : placement)
  const start = panel.getBoundingClientRect()
  await expect.poll(() => host.emitted('opened')?.length).toBe(1)
  const end = panel.getBoundingClientRect()
  expect(Math.sign(end.x - start.x)).toBe(x)
  expect(Math.sign(end.y - start.y)).toBe(y)
})

it('持久面板重新打开时保留内容，按新的锚点位置滑入，每次只触发一次完成事件', async () => {
  const host = mount(Popover, {
    attachTo: document.body,
    props: { role: 'dialog', persistent: true, placement: 'bottom' },
    slots: {
      reference: () => h('button', 'Trigger'),
      default: () => h('input', { style: 'height: 48px; width: 80px' }),
    },
    global: {
      stubs: { transition: false },
    },
  })
  host.element.setAttribute('style', 'position: fixed; left: 40%; top: 20px')
  await host.setProps({ modelValue: true })
  await expect.poll(() => host.emitted('opened')?.length).toBe(1)
  const panel = page.getByRole('dialog').element()
  expect(panel.getAttribute('data-z-placement')).toBe('bottom')
  const input = panel.querySelector('input')!
  input.value = 'draft'
  await host.setProps({ modelValue: false })
  await expect.poll(() => host.emitted('closed')?.length).toBe(1)
  expect(panel.isConnected).toBe(true)
  expect(getComputedStyle(panel).display).toBe('none')
  host.element.setAttribute('style', 'position: fixed; left: 40%; bottom: 20px')
  await host.setProps({ modelValue: true })
  await host.vm.$nextTick()
  expect(panel.getAttribute('data-z-placement')).toBe('top')
  const start = panel.getBoundingClientRect().top
  await expect.poll(() => host.emitted('opened')?.length).toBe(2)
  expect(start).toBeGreaterThan(panel.getBoundingClientRect().top)
  expect(panel.querySelector('input')?.value).toBe('draft')
})
