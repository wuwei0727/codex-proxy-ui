import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { ZDivider as Divider } from '../index'

it('水平分割线支持内容和线型，纵向只显示分割线并更新方向语义', async () => {
  const divider = mount(Divider, {
    slots: { default: '高级设置' },
  })
  expect(divider.attributes('role')).toBe('separator')
  expect(divider.attributes('aria-orientation')).toBe('horizontal')
  expect(divider.text()).toBe('高级设置')
  expect(divider.get('span').element.style.borderTopStyle).toBe('solid')
  await divider.setProps({ borderStyle: 'dotted', contentPosition: 'left' })
  expect(divider.get('span').element.style.borderTopStyle).toBe('dotted')
  await divider.setProps({ direction: 'vertical' })
  expect(divider.attributes('aria-orientation')).toBe('vertical')
  expect(divider.element.style.borderLeftStyle).toBe('dotted')
  expect(divider.text()).toBe('')
})
