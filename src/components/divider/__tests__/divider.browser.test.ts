import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Divider from '../Divider.vue'
import '../../../styles/index.css'

it('内容按水平位置分配左右线长，纵向分隔保持一行文字高度', async () => {
  const divider = mount(Divider, {
    attachTo: document.body,
    attrs: { style: 'width: 320px' },
    slots: { default: '配置' },
  })
  function difference() {
    const [left, right] = divider.findAll('[aria-hidden]').map(line => line.element.getBoundingClientRect().width)
    return left! - right!
  }
  expect(difference()).toBeCloseTo(0, 0)
  await divider.setProps({ contentPosition: 'left' })
  expect(difference()).toBeLessThan(0)
  await divider.setProps({ contentPosition: 'right' })
  expect(difference()).toBeGreaterThan(0)
  await divider.setProps({ direction: 'vertical' })
  expect(divider.element.getBoundingClientRect().height).toBeCloseTo(Number.parseFloat(getComputedStyle(divider.element).fontSize), 0)
})
