import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { Menu, MenuItem, MenuItemGroup, SubMenu } from '..'

function item(index: string, disabled = false) {
  return h(MenuItem, { index, disabled }, () => index)
}

function group(index: string, children: () => unknown[], disabled = false) {
  return h(SubMenu, { index, disabled }, {
    title: () => index,
    default: children,
  })
}

it('只在选择可用菜单项时发出完整路径，收起分组后高亮移至父项', async () => {
  const menu = mount(Menu, {
    slots: {
      default: () => group('settings', () => [
        h(MenuItemGroup, { title: 'Account' }, () => [
          item('general'),
          item('locked', true),
        ]),
      ]),
    },
  })
  const trigger = menu.get('button[aria-expanded]')
  await trigger.trigger('click')
  expect(trigger.attributes('aria-expanded')).toBe('true')
  expect(menu.emitted('open')).toEqual([
    [
      'settings',
      ['settings'],
    ],
  ])
  const [child, locked] = menu.findAll('.z-menu-item')
  await locked!.trigger('click')
  expect(menu.emitted('select')).toBeUndefined()
  await child!.trigger('click')
  const path = ['settings', 'general']
  expect(menu.emitted('select')).toEqual([
    [
      'general',
      path,
      { index: 'general', indexPath: path },
    ],
  ])
  expect(child!.attributes('aria-current')).toBe('page')
  expect(menu.get('.is-current').element).toBe(child!.element)
  await trigger.trigger('click')
  expect(menu.emitted('close')).toEqual([
    [
      'settings',
      ['settings'],
    ],
  ])
  expect(menu.get('.is-current').element).toBe(trigger.element)
  expect(menu.get('.z-sub-menu__panel').attributes()).toHaveProperty('inert')
})

it('支持指定默认分组、逐级展开、单一路径以及外部同步选中项', async () => {
  const menu = mount(Menu, {
    props: {
      defaultOpeneds: ['other'],
      uniqueOpened: true,
    },
    slots: {
      default: () => [
        group('root', () => [
          group('inner', () => [
            item('one'),
            item('two'),
          ]),
        ]),
        group('other', () => [
          item('other-child'),
        ]),
        group('disabled', () => [
          item('blocked'),
        ], true),
      ],
    },
  })
  const expanded = () => menu.findAll('[aria-expanded=true]').map(b => b.text())
  expect(expanded()).toEqual(['other'])
  menu.vm.open('disabled')
  await nextTick()
  expect(expanded()).toEqual(['other'])
  expect(menu.get('button.z-menu-item:disabled').text()).toBe('blocked')
  menu.vm.open('inner')
  await nextTick()
  expect(expanded()).toEqual(['root', 'inner'])
  menu.vm.close('root')
  await nextTick()
  expect(expanded()).toEqual([])
  menu.vm.updateActiveIndex('one')
  await nextTick()
  expect(menu.get('[aria-current=page]').text()).toBe('one')
  await menu.setProps({ defaultActive: 'two' })
  expect(menu.get('[aria-current=page]').text()).toBe('two')
  await menu.setProps({ collapse: true })
  expect(expanded()).toEqual([])
  expect(menu.get('.is-current').text()).toBe('root')
  await menu.setProps({ collapse: false })
  expect(expanded()).toEqual(['root', 'inner'])
})

it('异步加载和移除当前页面时更新选中路径', async () => {
  const ready = ref(false)
  const menu = mount(Menu, {
    props: { defaultActive: 'plugin' },
    slots: {
      default: () => group('plugins', () => ready.value
        ? [
            item('plugin'),
          ]
        : []),
    },
  })
  ready.value = true
  await nextTick()
  expect(menu.get('[aria-expanded]').attributes('aria-expanded')).toBe('true')
  expect(menu.get('.is-current').text()).toBe('plugin')
  ready.value = false
  await nextTick()
  expect(menu.find('.is-current').exists()).toBe(false)
})
