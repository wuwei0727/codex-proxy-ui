import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import MenuItem from '../MenuItem.vue'

it('独立按钮可执行操作，加载与禁用状态均阻止点击', async () => {
  const item = mount(MenuItem, {
    slots: { default: 'Archive', icon: 'icon', loading: 'waiting' },
  })
  expect(item.text()).toContain('icon')
  expect(item.attributes('role')).toBeUndefined()
  await item.trigger('click')
  expect(item.emitted('click')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  await item.setProps({ loading: true })
  expect(item.text()).toContain('waiting')
  expect(item.text()).not.toContain('icon')
  expect(item.attributes('aria-busy')).toBe('true')
  expect(item.element.disabled).toBe(true)
  item.element.dispatchEvent(new MouseEvent('click'))
  await item.setProps({ loading: false, disabled: true })
  expect(item.element.disabled).toBe(true)
  item.element.dispatchEvent(new MouseEvent('click'))
  expect(item.emitted('click')).toHaveLength(1)
})
