import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import Space from '../Space.vue'
import '../../../styles/index.css'

it('填充布局平分行内空间，尾项占满下一行并保留行距', () => {
  const space = mount(Space, {
    attachTo: document.body,
    attrs: { style: 'width: 260px' },
    props: {
      size: [20, 8],
      fill: true,
      fillRatio: 40,
    },
    slots: {
      default: () => ['一', '二', '三'].map(label => h('div', label)),
    },
  })
  const [first, second, last] = [...space.element.children].map(child => child.getBoundingClientRect())
  expect(first!.width).toBe(120)
  expect(second!.left - first!.right).toBe(20)
  expect(last!.top - first!.bottom).toBe(8)
  expect(last!.width).toBe(260)
})
