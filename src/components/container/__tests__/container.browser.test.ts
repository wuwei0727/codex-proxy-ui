import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { Fragment, h } from 'vue'
import { Aside, Container, Footer, Header, Main } from '../index'
import '../../../styles/index.css'

it('只检查当前容器直接子项，支持嵌套、片段和显式方向', async () => {
  const layout = mount(Container, {
    attachTo: document.body,
    slots: {
      default: () => [
        h(Aside, { width: '140px' }),
        h(Container, null, () => h(Fragment, null, [
          h(Header, { height: '42px' }),
          h(Main),
          h(Footer),
        ])),
      ],
    },
  })
  const inner = layout.get('section > section').element
  expect(getComputedStyle(layout.element).flexDirection).toBe('row')
  expect(getComputedStyle(inner).flexDirection).toBe('column')
  expect(getComputedStyle(layout.get('header').element).height).toBe('42px')
  expect(getComputedStyle(layout.get('footer').element).height).toBe('60px')
  expect(getComputedStyle(layout.get('aside').element).width).toBe('140px')
  await layout.setProps({ direction: 'vertical' })
  expect(getComputedStyle(layout.element).flexDirection).toBe('column')
})
