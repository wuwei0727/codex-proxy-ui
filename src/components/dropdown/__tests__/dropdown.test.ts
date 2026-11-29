import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import MenuItem from '../../menu-item/MenuItem.vue'
import Dropdown from '../Dropdown.vue'

it('opens by keyboard, skips disabled items, selects and returns focus to the trigger', async () => {
  const menu = mount(Dropdown, {
    attachTo: document.body,
    global: { stubs: { teleport: true } },
    slots: {
      reference: ({ trigger }) => h('button', trigger, 'Actions'),
      default: () => ['First', 'Locked', 'Last'].map(label => h(MenuItem, { disabled: label === 'Locked' }, () => label)),
    },
  })
  const trigger = menu.get('button[aria-haspopup="menu"]')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  await nextTick()
  const items = menu.findAll('[role=menuitem]')
  expect(items).toHaveLength(3)
  expect(document.activeElement).toBe(items[0]!.element)
  await menu.get('[role=menu]').trigger('keydown', { key: 'ArrowDown' })
  expect(document.activeElement).toBe(items[2]!.element)
  await items[2]!.trigger('click')
  expect(trigger.attributes('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger.element)
})
