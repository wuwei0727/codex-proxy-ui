import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { applyTheme, createTheme } from '../../../theme'
import { Cascader, CascaderPanel } from '../index'
import '../../../styles/index.css'

const options = [
  {
    label: 'North',
    value: 0,
    children: [
      { label: 'A', value: 'a', disabled: true },
      { label: 'B', value: 'b' },
    ],
  },
]
it('键盘浏览传送的菜单，跳过禁用项，选择后回显路径并可清空', async () => {
  const view = mount(Cascader, {
    attachTo: document.body,
    props: { options, clearable: true },
  })
  const field = page.getByRole('combobox')
  await field.click()
  await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}')
  await expect.element(field).toHaveValue('North / B')
  expect(view.emitted('change')?.[0]).toEqual([
    [0, 'b'],
  ])
  await page.getByRole('button', { name: 'Clear', exact: false }).click()
  expect(view.emitted('clear')).toHaveLength(1)
  expect(view.emitted('change')?.at(-1)).toEqual([undefined])
  await expect.element(field).toHaveValue('')
})
it('筛选保留最新结果，旧的异步 beforeFilter 不会覆盖新输入', async () => {
  let finish!: () => void
  let waiting = false
  const old = new Promise<void>((resolve) => {
    finish = resolve
  })
  const view = mount(Cascader, {
    attachTo: document.body,
    props: {
      options,
      filterable: true,
      debounce: 0,
      beforeFilter: (key) => {
        if (key !== 'A')
          return true
        waiting = true
        return old
      },
    },
  })
  const field = page.getByRole('combobox')
  await field.click()
  await field.fill('A')
  await expect.poll(() => waiting).toBe(true)
  await field.fill('B')
  const option = page.getByRole('treeitem', { name: 'North / B' })
  await expect.element(option).toBeVisible()
  finish()
  await option.click()
  expect(view.vm.presentText).toBe('North / B')
})

it('搜索选中时立即回显，搜索结果保持原宽淡出，重新展开后恢复级联菜单', async () => {
  const view = mount(Cascader, {
    attachTo: document.body,
    props: { options, filterable: true, debounce: 0 },
    global: {
      stubs: { transition: false },
    },
  })
  const field = page.getByRole('combobox')
  await field.click()
  await field.fill('B')
  const result = page.getByRole('treeitem', { name: 'North / B' })
  await expect.element(result).toBeVisible()
  const tree = page.getByRole('tree').element()
  const panel = tree.closest('[data-z-overlay]')!
  await expect.poll(() => getComputedStyle(panel).opacity).toBe('1')
  const width = tree.getBoundingClientRect().width
  await result.click()
  expect(view.emitted('change')).toHaveLength(1)
  expect(view.get('input').element.value).toBe('North / B')
  expect(field.element().getAttribute('aria-expanded')).toBe('false')
  expect(tree.textContent).toBe('North / B')
  expect(tree.getBoundingClientRect().width).toBe(width)
  await expect.poll(() => getComputedStyle(panel).display).toBe('none')
  expect(tree.querySelectorAll('[role=group]')).toHaveLength(2)
  await field.click()
  await expect.element(page.getByRole('treeitem', { name: 'B', exact: true })).toHaveAttribute('aria-selected', 'true')
})

it('虚拟列表滚动到末项时仍能通过键盘选择', async () => {
  const view = mount(CascaderPanel, {
    attachTo: document.body,
    props: {
      virtualScroll: true,
      options: Array.from({ length: 1000 }, (_, value) => ({
        value,
        label: String(value),
      })),
    },
  })
  const tree = page.getByRole('tree')
  await tree.element().focus()
  await userEvent.keyboard('{End}')
  await expect.element(page.getByRole('treeitem', { name: '999' })).toBeVisible()
  expect(view.findAll('[role=treeitem]').length).toBeLessThan(20)
  await userEvent.keyboard('{Enter}')
  expect(view.emitted('change')?.[0]).toEqual([
    [999],
  ])
})

it.each([true, false])('单选重开时弱化已选文字，输入和收起后恢复正常文字颜色（filterable=%s）', async (filterable) => {
  applyTheme(document.documentElement, createTheme())
  const view = mount(Cascader, {
    attachTo: document.body,
    props: { options, filterable, clearable: true },
  })
  const field = page.getByRole('combobox')
  const input = view.get('input').element
  const muted = getComputedStyle(input, '::placeholder').color
  const normal = getComputedStyle(input).color
  expect(normal).not.toBe(muted)
  await view.setProps({
    modelValue: [0, 'b'],
  })
  await expect.element(field).toHaveValue('North / B')
  await field.click()
  expect(view.find('.z-cascader__clear').exists()).toBe(false)
  if (filterable) {
    expect(input.value).toBe('')
    expect(input.placeholder).toBe('North / B')
    expect(getComputedStyle(input, '::placeholder').color).toBe(muted)
    await field.fill('B')
    expect(getComputedStyle(input).color).toBe(normal)
  }
  else {
    expect(input.value).toBe('North / B')
    expect(getComputedStyle(input).color).toBe(muted)
  }
  await userEvent.keyboard('{Escape}')
  await expect.element(field).toHaveValue('North / B')
  expect(getComputedStyle(input).color).toBe(normal)
  expect(view.find('.z-cascader__clear').exists()).toBe(true)
})

it('普通菜单逐列展开，选中重开后保持列宽，单选叶子不显示对号', async () => {
  const view = mount(Cascader, {
    attachTo: document.body,
    props: { options, filterable: true, fitInputWidth: 304 },
    attrs: { style: 'width: 336px' },
  })
  const field = page.getByRole('combobox')
  const widths = () => Array.from(page.getByRole('tree').element().children, item => item.getBoundingClientRect().width)
  await field.click()
  await expect.poll(widths).toEqual([180])
  await page.getByRole('treeitem', { name: 'North' }).click()
  await expect.poll(widths).toEqual([180, 180])
  const leaf = page.getByRole('treeitem', { name: 'B', exact: true })
  await leaf.click()
  await field.click()
  await expect.poll(widths).toEqual([180, 180])
  expect(view.get('.z-cascader__wrapper').element.getBoundingClientRect().width).toBe(336)
  expect(leaf.element().getAttribute('aria-selected')).toBe('true')
  expect(leaf.element().querySelector('svg')).toBeNull()
})

it('fit-input-width 只控制搜索建议，可跟随输入框或指定像素宽度', async () => {
  const view = mount(Cascader, {
    attachTo: document.body,
    props: {
      options: [
        { value: 1, label: 'A very long suggestion that exceeds the default width of the input' },
      ],
      filterable: true,
      debounce: 0,
    },
  })
  const field = page.getByRole('combobox')
  const width = () => page.getByRole('tree').element().getBoundingClientRect().width
  const inputWidth = view.get('.z-cascader__wrapper').element.getBoundingClientRect().width
  expect(inputWidth).toBe(190)
  await field.click()
  await field.fill('long')
  await expect.poll(width).toBeGreaterThan(inputWidth)
  await view.setProps({ fitInputWidth: true })
  await expect.poll(width).toBe(inputWidth)
  await view.setProps({ fitInputWidth: 304 })
  await expect.poll(width).toBe(304)
})

it.each(['light', 'dark'] as const)('%s 主题中折叠计数和可关闭标签配色一致，也支持自定义配色', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const view = mount(Cascader, {
    attachTo: document.body,
    props: {
      options: [
        { value: 1, label: 'A' },
        { value: 2, label: 'B' },
      ],
      props: { multiple: true, emitPath: false },
      modelValue: [1, 2],
      collapseTags: true,
    },
  })
  const tags = view.findAll('.z-tag')
  expect(tags).toHaveLength(2)
  for (const tag of tags)
    expect(tag.classes()).toContain('z-tag--default')
  const style = (index: number) => getComputedStyle(tags[index]!.element)
  expect(style(0).color).toBe(style(1).color)
  expect(style(0).backgroundColor).toBe(style(1).backgroundColor)
  const background = style(0).backgroundColor
  await view.setProps({ tagType: 'success', tagEffect: 'dark' })
  expect(style(0).backgroundColor).not.toBe(background)
  expect(style(0).backgroundColor).toBe(style(1).backgroundColor)
})

it('点击复选框只触发一次更新，子项和父级正确显示半选及全选', async () => {
  const view = mount(CascaderPanel, {
    attachTo: document.body,
    props: {
      options: [
        {
          label: 'Team',
          value: 0,
          children: [
            { label: 'Red', value: 1 },
            { label: 'Blue', value: 2 },
          ],
        },
      ],
      props: { multiple: true },
    },
  })
  const parent = page.getByRole('treeitem', { name: 'Team' })
  await parent.click()
  const boxes = view.findAll('.z-checkbox__box')
  expect(boxes).toHaveLength(3)
  await userEvent.click(boxes[1]!.element)
  const input = view.get('input[type=checkbox]').element as HTMLInputElement
  expect(input.indeterminate).toBe(true)
  expect(parent.element().getAttribute('aria-checked')).toBe('mixed')
  await userEvent.click(boxes[0]!.element)
  expect(input.indeterminate).toBe(false)
  expect(input.checked).toBe(true)
  expect(view.emitted('change')).toHaveLength(2)
  await userEvent.click(boxes[0]!.element)
  expect(input.checked).toBe(false)
  expect(view.emitted('change')?.at(-1)).toEqual([[]])
})
