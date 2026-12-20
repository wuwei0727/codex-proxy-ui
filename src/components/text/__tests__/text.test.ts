import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Text from '../Text.vue'

it('单行省略优先于多行截断，保留原始文本', async () => {
  const text = mount(Text, {
    props: { tag: 'p', truncated: true, lineClamp: 2 },
    slots: { default: 'Model name' },
  })
  expect(text.element.tagName).toBe('P')
  expect(text.classes()).toContain('truncate')
  await text.setProps({ truncated: false })
  expect(text.classes()).not.toContain('truncate')
  expect(text.element.style.getPropertyValue('--text-lines')).toBe('2')
  expect(text.text()).toBe('Model name')
})
