import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Item from '../components/DescriptionsItem.vue'
import Descriptions from '../Descriptions.vue'
import '../../../styles/index.css'

it('纵向标签和内容按列对齐，跨行内容与下一个字段在同一底边', async () => {
  const description = mount(Descriptions, {
    attachTo: document.body,
    props: {
      title: '请求详情',
      column: 2,
      direction: 'vertical',
      border: true,
    },
    slots: {
      default: () => [
        h(Item, { label: '来源', rowspan: 2 }, () => '本地'),
        h(Item, { label: '状态' }, () => '成功'),
        h(Item, { label: '耗时' }, () => '12 ms'),
      ],
    },
  })
  await expect.element(page.getByRole('table', { name: '请求详情' })).toBeVisible()
  const [source, status, time] = description.findAll('td').map(cell => cell.element.getBoundingClientRect())
  expect(source!.bottom).toBe(time!.bottom)
  expect(status!.left).toBe(time!.left)
  expect(status!.bottom).toBeLessThan(time!.top)
})

it('默认使用无边布局，纵向字段与标题左侧对齐', () => {
  const description = mount(Descriptions, {
    attachTo: document.body,
    props: { title: '请求详情', direction: 'vertical' },
    slots: {
      default: () => h(Item, { label: '来源' }, () => '本地'),
    },
  })
  const table = description.get('table')
  const title = document.getElementById(table.attributes('aria-labelledby')!)!
  for (const cell of table.findAll('th, td')) {
    const style = getComputedStyle(cell.element)
    expect(style.borderInlineStartWidth).toBe('0px')
    expect(style.paddingInlineStart).toBe('0px')
    expect(cell.element.getBoundingClientRect().left).toBe(title.getBoundingClientRect().left)
  }
})

it.each(['light', 'dark'] as const)('%s 主题中分栏使用两档底色与圆角，窄屏下保持标签和数值在一行', (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const description = mount(Descriptions, {
    attachTo: document.body,
    attrs: { style: 'width: 240px' },
    props: { border: true, column: 2 },
    slots: {
      default: () => [
        h(Item, { label: '请求来源' }, () => '桌面端'),
        h(Item, { label: '耗时' }, () => '328 ms'),
      ],
    },
  })
  const label = getComputedStyle(description.get('th').element)
  const content = getComputedStyle(description.get('td').element)
  expect(label.backgroundColor).not.toBe(content.backgroundColor)
  for (const cell of description.findAll('th,td')) {
    const style = getComputedStyle(cell.element)
    expect(style.borderWidth).toBe('0px')
    expect(style.borderRadius).not.toBe('0px')
    expect(cell.element.clientHeight).toBeLessThan(40)
  }
})
