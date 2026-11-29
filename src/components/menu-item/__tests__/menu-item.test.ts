import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import MenuItem from '../MenuItem.vue'

it('renders standalone actions and blocks both busy and disabled items', async () => {
  const item = mount(MenuItem, { slots: { default: 'Archive', icon: 'icon', loading: 'waiting' } })
  expect(item.text()).toContain('icon')
  expect(item.attributes('role')).toBeUndefined()
  await item.setProps({ loading: true })
  expect(item.text()).toContain('waiting')
  expect(item.text()).not.toContain('icon')
  expect(item.attributes('aria-busy')).toBe('true')
  expect(item.element.disabled).toBe(true)
  await item.setProps({ loading: false, disabled: true })
  expect(item.element.disabled).toBe(true)
})
