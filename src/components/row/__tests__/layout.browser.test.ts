import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import Col from '../../col/Col.vue'
import Row from '../Row.vue'
import '../../../styles/index.css'

it('24 栏布局的间隔、偏移和响应式断点跟随可用宽度', async () => {
  await page.viewport(960, 500)
  const row = mount(Row, {
    attachTo: document.body,
    props: {
      tag: 'section',
      gutter: 16,
      align: 'middle',
      justify: 'space-between',
    },
    attrs: { style: 'width:480px' },
    slots: {
      default: () => [
        h(Col, {
          span: 8,
          offset: 2,
          xs: 0,
          sm: 12,
          md: { span: 6, push: 1 },
          xl: { pull: 2, push: 0 },
        }),
        h(Col, { span: 4, tag: 'aside' }),
      ],
    },
  })
  expect(row.element.tagName).toBe('SECTION')
  const style = getComputedStyle(row.element)
  expect(style.justifyContent).toBe('space-between')
  expect(style.alignItems).toBe('center')
  const el = row.get('.z-col').element
  const col = getComputedStyle(el)
  expect(style.marginLeft).toBe('-8px')
  expect(col.paddingLeft).toBe('8px')
  expect(el.getBoundingClientRect().left - row.element.getBoundingClientRect().left).toBeCloseTo(40, 1)
  for (const [width, expected] of [
    [767, 0],
    [768, 240],
    [992, 120],
    [1199, 120],
    [1920, 120],
  ] as const) {
    await page.viewport(width, 500)
    await expect.poll(() => el.getBoundingClientRect().width).toBe(expected)
  }
  expect(el.getBoundingClientRect().left - row.element.getBoundingClientRect().left).toBeCloseTo(0, 1)
  expect(row.get('aside').element.getBoundingClientRect().width).toBeCloseTo(80, 1)
  await row.setProps({ gutter: 0 })
  expect(col.paddingLeft).toBe('0px')
})
