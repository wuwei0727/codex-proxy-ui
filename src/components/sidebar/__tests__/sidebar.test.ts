import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Sidebar from '../Sidebar.vue'

it('opens groups, emits full navigation paths and supports externally updating the active item', async () => {
  const items = [
    {
      index: 'settings',
      label: 'Settings',
      children: [
        { index: 'general', label: 'General' },
        { index: 'locked', label: 'Locked', disabled: true },
      ],
    },
  ]
  const sidebar = mount(Sidebar, {
    props: { items, navigationLabel: 'Navigation' },
    slots: { brand: 'Console', footer: 'Account' },
  })
  const group = sidebar.get('button[aria-expanded]')
  await group.trigger('click')
  expect(group.classes()).toContain('is-expanded')
  expect(sidebar.emitted('open')).toEqual([
    [
      'settings',
      ['settings'],
    ],
  ])
  const child = sidebar.findAll('button').find(button => button.text() === 'General')!
  await child.trigger('click')
  expect(sidebar.emitted('select')).toEqual([
    [
      'general',
      ['settings', 'general'],
    ],
  ])
  expect(child.attributes('aria-current')).toBe('page')
  expect(sidebar.get('.z-sidebar__submenu .z-sidebar__item.is-active').element).toBe(child.element)
  await group.trigger('click')
  expect(sidebar.emitted('close')).toEqual([
    [
      'settings',
      ['settings'],
    ],
  ])
  await sidebar.setProps({ collapse: true, collapseWidth: '50px' })
  expect(sidebar.classes()).toContain('is-collapsed')
  expect(group.classes()).not.toContain('is-expanded')
  expect(sidebar.element.style.width).toBe('50px')
  expect(sidebar.text()).toContain('Account')
})

it('applies default active and open groups and supports the public navigation methods', async () => {
  const sidebar = mount(Sidebar, {
    props: {
      items: [
        {
          index: 'group',
          label: 'Group',
          children: [
            { index: 'one', label: 'One' },
            { index: 'two', label: 'Two' },
          ],
        },
      ],
      defaultActive: 'one',
      defaultOpeneds: ['group'],
    },
  })
  expect(sidebar.get('[aria-current=page]').text()).toBe('One')
  sidebar.vm.close('group')
  await sidebar.vm.$nextTick()
  expect(sidebar.get('button[aria-expanded]').attributes('aria-expanded')).toBe('false')
  sidebar.vm.open('group')
  sidebar.vm.updateActiveIndex('two')
  await sidebar.vm.$nextTick()
  expect(sidebar.get('[aria-current=page]').text()).toBe('Two')
})
