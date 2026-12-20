import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Collapse from '../Collapse.vue'
import CollapseItem from '../components/CollapseItem.vue'
import '../../../styles/index.css'

it('原生键盘激活一次，折叠时内容退出布局和 Tab 顺序', async () => {
  applyTheme(document.documentElement, createTheme())
  const group = mount(Collapse, {
    attachTo: document.body,
    slots: {
      default: () => [
        h(CollapseItem, { name: 'first', title: '首项' }, () => h('input')),
        h(CollapseItem, { name: 'last', title: '末项' }),
      ],
    },
  })
  const [first, last] = group.findAll('button')
  const panel = group.get('[role="region"]').element
  first!.element.focus()
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => panel.clientHeight).toBeGreaterThan(0)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(group.get('input').element)
  await userEvent.keyboard('{Shift>}{Tab}{/Shift} ')
  await expect.poll(() => panel.clientHeight).toBe(0)
  await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(last!.element)
  expect(group.emitted('change')).toEqual([
    [
      ['first'],
    ],
    [[]],
  ])
})

it('窄面板长标题换行，图标留在标题旁，正文与标题对齐', async () => {
  applyTheme(document.documentElement, createTheme())
  const group = mount(Collapse, {
    attachTo: document.body,
    props: {
      modelValue: [1],
      expandIconPosition: 'left',
    },
    attrs: { style: 'width: 180px' },
    slots: {
      default: () => [
        h(CollapseItem, { name: 1, title: '检查记录与上次运行的详细信息' }, () => h('span', '检查通过')),
        h(CollapseItem, { name: 2, title: '检查报告' }),
      ],
    },
  })
  const header = group.get('button').element
  const title = header.firstElementChild!.getBoundingClientRect()
  const icon = group.get('svg').element.getBoundingClientRect()
  const content = group.get('[role=region] span').element.getBoundingClientRect()
  expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth)
  expect(icon.right).toBeLessThan(title.left)
  expect(icon.top).toBeGreaterThanOrEqual(title.top)
  expect(icon.bottom).toBeLessThanOrEqual(title.bottom)
  expect(content.left).toBeCloseTo(title.left)
  expect(content.bottom).toBeLessThan(group.findAll('button')[1]!.element.getBoundingClientRect().top)
})
