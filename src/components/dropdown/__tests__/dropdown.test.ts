import type { DropdownProps } from '../types'
import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Button from '../../button/Button.vue'
import Divider from '../../divider/Divider.vue'
import MenuItem from '../../menu-item/MenuItem.vue'
import { ZDropdown as Dropdown, ZDropdownItem as DropdownItem, ZDropdownMenu as DropdownMenu } from '../index'

it('保留 reference 触发器和默认菜单插槽，跳过禁用和加载中的菜单项', async () => {
  const select = vi.fn()
  const menu = mount(Dropdown, {
    attachTo: document.body,
    props: { menuClass: 'actions', popperClass: 'menu-panel' },
    global: {
      stubs: { teleport: true },
    },
    slots: {
      reference: ({ trigger }) => h('button', trigger, 'Actions'),
      default: () => ['First', 'Locked', 'Pending', 'Last'].map(label => h(MenuItem, {
        disabled: label === 'Locked',
        loading: label === 'Pending',
        onClick: select,
      }, () => label)),
    },
  })
  const trigger = menu.get('button[aria-haspopup="menu"]')
  expect(trigger.classes()).toContain('z-dropdown__trigger')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  await nextTick()
  const items = menu.findAll('[role=menuitem]')
  expect(items).toHaveLength(4)
  expect(menu.get('.z-dropdown__panel.menu-panel [role=menu]').classes()).toEqual(expect.arrayContaining(['z-dropdown-menu', 'actions']))
  expect(menu.classes()).toContain('is-open')
  expect(document.activeElement).toBe(items[0]!.element)
  await menu.get('[role=menu]').trigger('keydown', { key: 'ArrowDown' })
  expect(document.activeElement).toBe(items[3]!.element)
  await items[3]!.trigger('click')
  expect(select).toHaveBeenCalledTimes(1)
  expect(menu.classes()).not.toContain('is-open')
  expect(trigger.attributes('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger.element)
})

function mountDropdown(props: DropdownProps = {}) {
  return mount(Dropdown, {
    attachTo: document.body,
    props: { teleported: false, ...props },
    slots: {
      default: () => h(Button, { class: 'actions-trigger' }, () => 'Actions'),
      dropdown: () => h(DropdownMenu, () => [
        h('div', { 'role': 'group', 'aria-label': 'Edit' }, [
          h(DropdownItem, { disabled: true, command: 'locked' }, () => 'Locked'),
          h(DropdownItem, { command: 0, icon: 'i' }, () => [
            'Copy',
            h('kbd', '⌘C'),
          ]),
        ]),
        h(DropdownItem, {
          divided: true,
          command: { action: 'remove' },
          icon: 'i',
        }, {
          icon: () => h('svg'),
          default: () => 'Remove',
        }),
      ]),
    },
  })
}

it('默认在悬停 150 毫秒后显示，移出后延迟关闭', async () => {
  vi.useFakeTimers()
  try {
    const menu = mountDropdown()
    await nextTick()
    await menu.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(149)
    expect(menu.find('[role=menu]').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(menu.find('[role=menu]').exists()).toBe(true)
    await menu.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(150)
    expect(menu.emitted('visibleChange')).toEqual([
      [true],
      [false],
    ])
  }
  finally {
    vi.useRealTimers()
  }
})

it('点击菜单项按原值发送命令，禁用项不触发，hide-on-click 控制是否收起', async () => {
  const menu = mountDropdown({ trigger: 'click', hideOnClick: false })
  const trigger = menu.get('[aria-haspopup=menu]')
  await nextTick()
  await trigger.trigger('click', { detail: 1 })
  const panel = menu.get('[role=menu]')
  expect(trigger.classes()).toEqual(expect.arrayContaining(['z-dropdown__trigger', 'actions-trigger']))
  expect(panel.attributes('aria-labelledby')).toBe(trigger.attributes('id'))
  expect(trigger.attributes('aria-controls')).toBe(panel.attributes('id'))
  expect(panel.get('[role=group]').get('kbd').text()).toBe('⌘C')
  const [locked, copy, remove] = menu.findAll('[role=menuitem]')
  expect(locked!.classes()).toEqual(expect.arrayContaining(['z-dropdown-item', 'z-menu-item', 'is-disabled']))
  expect(copy!.find('i').exists()).toBe(true)
  expect(remove!.find('i').exists()).toBe(false)
  expect(remove!.find('svg').exists()).toBe(true)
  const divider = menu.getComponent(Divider)
  expect(divider.classes()).toContain('z-dropdown-item__divider')
  expect(divider.attributes('role')).toBe('separator')
  expect(remove!.element.previousElementSibling).toBe(divider.element)
  await locked!.trigger('click')
  expect(menu.emitted('command')).toBeUndefined()
  await copy!.trigger('click')
  expect(menu.emitted('command')).toEqual([
    [0],
  ])
  expect(trigger.attributes('aria-expanded')).toBe('true')
  await menu.setProps({ hideOnClick: true })
  await remove!.trigger('click')
  expect(menu.emitted('command')).toEqual([
    [0],
    [
      { action: 'remove' },
    ],
  ])
  expect(trigger.attributes('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger.element)
})

it('键盘跨分组跳过不可用项和分隔线，支持首尾跳转、循环和退出', async () => {
  const menu = mountDropdown()
  const trigger = menu.get('[aria-haspopup=menu]')
  await trigger.trigger('keydown', { key: 'Enter' })
  await nextTick()
  const [, copy, remove] = menu.findAll('[role=menuitem]')
  expect(document.activeElement).toBe(copy!.element)
  await copy!.trigger('keydown', { key: 'ArrowUp' })
  expect(document.activeElement).toBe(remove!.element)
  await menu.setProps({ loop: false })
  await remove!.trigger('keydown', { key: 'ArrowDown' })
  expect(document.activeElement).toBe(remove!.element)
  await remove!.trigger('keydown', { key: 'Home' })
  expect(document.activeElement).toBe(copy!.element)
  await copy!.trigger('keydown', { key: 'End' })
  expect(document.activeElement).toBe(remove!.element)
  await remove!.trigger('keydown', { key: 'Escape' })
  expect(document.activeElement).toBe(trigger.element)
  expect(trigger.attributes('aria-expanded')).toBe('false')
  expect(menu.emitted('command')).toBeUndefined()
})

it('按配置的触发键打开，空格或回车只执行一次操作', async () => {
  const menu = mountDropdown({
    triggerKeys: ['ArrowUp'],
  })
  const trigger = menu.get('[aria-haspopup=menu]')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  expect(menu.find('[role=menu]').exists()).toBe(false)
  for (const key of [' ', 'Enter']) {
    await trigger.trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    const remove = menu.findAll('[role=menuitem]').at(-1)!
    expect(document.activeElement).toBe(remove.element)
    await remove.trigger('keydown', { key })
    expect(document.activeElement).toBe(trigger.element)
  }
  expect(menu.emitted('command')).toEqual([
    [
      { action: 'remove' },
    ],
    [
      { action: 'remove' },
    ],
  ])
})

it('全部禁用时聚焦菜单容器，Tab 可以离开且不执行命令', async () => {
  const menu = mount(Dropdown, {
    attachTo: document.body,
    props: { teleported: false },
    slots: {
      default: () => h('button', 'Actions'),
      dropdown: () => h(DropdownMenu, () => h(DropdownItem, { disabled: true }, () => 'Locked')),
    },
  })
  const trigger = menu.get('[aria-haspopup=menu]')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  await nextTick()
  const panel = menu.get('[role=menu]')
  expect(document.activeElement).toBe(panel.element)
  await panel.trigger('keydown', { key: 'Enter' })
  await panel.trigger('keydown', { key: 'Tab' })
  expect(menu.emitted('command')).toBeUndefined()
  expect(trigger.attributes('aria-expanded')).toBe('false')
})

it('禁用时关闭，鼠标、键盘和实例方法不能重新打开', async () => {
  const menu = mountDropdown({ trigger: 'click' })
  await menu.vm.handleOpen()
  expect(menu.find('[role=menu]').exists()).toBe(true)
  await menu.setProps({ disabled: true })
  const trigger = menu.get('button[aria-haspopup=menu]')
  expect(trigger.attributes('disabled')).toBeDefined()
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  await menu.trigger('click')
  await menu.vm.handleOpen()
  expect(menu.find('[role=menu]').exists()).toBe(false)
  expect(menu.emitted('visibleChange')).toEqual([
    [true],
    [false],
  ])
  await menu.setProps({ disabled: false })
  await menu.vm.handleOpen()
  expect(menu.find('[role=menu]').exists()).toBe(true)
  menu.vm.handleClose()
  await nextTick()
  expect(menu.find('[role=menu]').exists()).toBe(false)
})
