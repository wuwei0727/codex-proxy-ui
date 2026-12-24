import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { ZTreeSelect } from '..'
import { applyTheme, createTheme } from '../../../theme'
import Select from '../../select/Select.vue'
import '../../../styles/index.css'

const data = [
  {
    value: 'docs',
    label: '文档',
    children: [
      { value: 'manual', label: '手册' },
    ],
  },
]

it('未指定宽度时占满容器，菜单跟随控件宽度并允许业务覆盖', async () => {
  const field = mount(ZTreeSelect, {
    props: { data, checkStrictly: true, placeholder: '选择目录' },
    attachTo: document.body,
  })
  const root = field.element as HTMLElement
  root.parentElement!.style.width = '275px'
  const input = page.getByRole('combobox')
  expect(root.clientWidth).toBe(275)
  expect(input.element().clientWidth).toBeGreaterThan(180)
  await input.click()
  const tree = page.getByRole('tree')
  await expect.poll(() => tree.element().clientWidth).toBe(275)
  await page.getByRole('treeitem').click()
  expect(field.emitted('change')).toEqual([
    ['docs'],
  ])
  root.classList.add('w-48')
  expect(root.clientWidth).toBe(192)
})

function optionStyle(el: Element) {
  const { backgroundColor, color, fontWeight, height, borderRadius, boxShadow } = getComputedStyle(el)
  return {
    backgroundColor,
    color,
    fontWeight,
    height,
    borderRadius,
    boxShadow,
  }
}

it.each(['light', 'dark'] as const)('%s 主题下树选择与普通选择共用选中、键盘定位与禁用样式', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const options = [
    ...data[0]!.children,
    { label: '模板', value: 'template' },
    { label: '归档', value: 'archive', disabled: true },
  ]
  const select = mount(Select, {
    props: { options, modelValue: 'manual', filterable: true },
    attachTo: document.body,
  })
  await page.getByRole('combobox').click()
  await userEvent.keyboard('{ArrowDown}')
  const states = Array.from(document.querySelectorAll('[role=option]'))
  expect(states).toHaveLength(3)
  await Promise.all(states.flatMap(el => el.getAnimations().map(a => a.finished)))
  const expected = states.map(optionStyle)
  select.unmount()

  mount(ZTreeSelect, {
    props: {
      data: [
        { ...data[0], children: options },
      ],
      modelValue: 'manual',
      filterable: true,
    },
    attachTo: document.body,
  })
  const input = page.getByRole('combobox')
  await input.click()
  const rows = Array.from(document.querySelectorAll('[role=treeitem]')).slice(1)
  expect(rows).toHaveLength(3)
  expect(input.element().getAttribute('aria-activedescendant')).toBe(rows[0]!.id)
  expect(rows[0]!.querySelector('svg')).toBeNull()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(input).toHaveFocus()
  expect(input.element().getAttribute('aria-activedescendant')).toBe(rows[1]!.id)
  expect(rows[0]!.getAttribute('aria-selected')).toBe('true')
  await expect.poll(() => rows.map(optionStyle)).toEqual(expected)
})
