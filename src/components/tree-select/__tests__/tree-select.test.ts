import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { ZTreeSelect } from '..'

const data = [
  {
    value: 0,
    label: 'Fruit',
    children: [
      { value: 1, label: 'Apple' },
      { value: 2, label: 'Pear' },
      { value: 3, label: 'Plum', disabled: true },
    ],
  },
  { value: 4, label: 'Rice' },
]
const global = {
  stubs: { teleport: true },
}

it('挂载到页面主体后，方向键展开并选中后代，焦点保持在输入框', async () => {
  const field = mount(ZTreeSelect, {
    props: {
      data,
      modelValue: 4,
      filterable: true,
      popperClass: 'fruit-panel',
    },
    attachTo: document.body,
  })
  const input = field.get('input')
  expect(input.element.placeholder).toBe('Rice')
  input.element.focus()
  const press = (key: string) => input.trigger('keydown', { key })
  await press('ArrowDown')
  const panel = document.getElementById(input.attributes('aria-controls')!)!
  expect(panel.getAttribute('role')).toBe('tree')
  expect(field.element.contains(panel)).toBe(false)
  expect(field.classes()).toContain('is-open')
  expect(panel.matches('.fruit-panel .z-tree-select__dropdown .z-tree-select__tree.z-tree')).toBe(true)
  expect(panel.querySelector('.z-tree__node.is-selected')?.textContent).toBe('Rice')
  expect(document.getElementById(input.attributes('aria-activedescendant')!)?.textContent).toBe('Rice')
  await press('Home')
  await press('ArrowRight')
  await press('ArrowRight')
  expect(document.getElementById(input.attributes('aria-activedescendant')!)?.textContent).toBe('Apple')
  expect(panel.querySelector('.z-tree__node.is-active')?.textContent).toBe('Apple')
  await press('Enter')
  expect(field.emitted('change')).toEqual([
    [1],
  ])
  expect(document.activeElement).toBe(input.element)
  expect(field.classes()).not.toContain('is-open')
  expect(input.attributes('aria-expanded')).toBe('false')
})

it('多选清空时保留已禁用的选项', async () => {
  const field = mount(ZTreeSelect, {
    props: {
      data,
      modelValue: [1, 3, 4],
      clearable: true,
      multiple: true,
    },
    global,
  })
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('change')).toEqual([
    [
      [3],
    ],
  ])
  await field.setProps({
    modelValue: [3],
  })
  expect(field.find('button[aria-label^="Clear"]').exists()).toBe(false)
})

it.each([
  [true, 0],
  [false, 1],
])('单选勾选分支，严格模式为 %s', async (checkStrictly, expected) => {
  const field = mount(ZTreeSelect, {
    props: { data, showCheckbox: true, checkStrictly },
    global,
  })
  await field.get('input').trigger('keydown', { key: 'Enter' })
  await field.get('input[type=checkbox]').setValue(true)
  expect(field.emitted('change')).toEqual([
    [expected],
  ])
})

it('默认只选叶子，单选回显、清空并关闭下拉树', async () => {
  const field = mount(ZTreeSelect, {
    props: { data, clearable: true, modelValue: undefined },
    global,
  })
  const input = field.get('input')
  await nextTick()
  await input.trigger('click')
  expect(input.attributes('aria-haspopup')).toBe('tree')
  expect(input.attributes('aria-controls')).toBe(field.get('[role=tree]').attributes('id'))
  await field.get('[role=treeitem]').trigger('click')
  expect(field.emitted('change')).toBeUndefined()
  await field.findAll('[role=treeitem]')[3]!.trigger('click')
  expect(field.emitted('change')).toBeUndefined()
  await field.findAll('[role=treeitem]')[1]!.trigger('click')
  expect(field.emitted('change')).toEqual([
    [1],
  ])
  expect(input.attributes('aria-expanded')).toBe('false')
  await field.setProps({ modelValue: 1 })
  expect(input.element.value).toBe('Apple')
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    [1],
    [undefined],
  ])
  expect(field.emitted('clear')).toHaveLength(1)
})

it('自定义字段与严格模式可选取键为零的父节点，禁用时关闭', async () => {
  const field = mount(ZTreeSelect, {
    props: {
      data: [
        {
          id: 0,
          name: 'West',
          items: [
            { id: 1, name: 'Oak' },
          ],
        },
      ],
      nodeKey: 'id',
      props: {
        children: 'items',
        label: row => row.name,
      },
      modelValue: 1,
      checkStrictly: true,
    },
    global,
  })
  const input = field.get('input')
  expect(input.element.value).toBe('Oak')
  await input.trigger('keydown', { key: 'ArrowDown' })
  expect(field.text()).toContain('Oak')
  await field.get('[role=treeitem]').trigger('click')
  expect(field.emitted('change')).toEqual([
    [0],
  ])
  await field.setProps({ modelValue: 0 })
  expect(input.element.value).toBe('West')
  await input.trigger('click')
  await field.setProps({ disabled: true })
  expect(input.element.disabled).toBe(true)
  expect(field.find('[role=tree]').exists()).toBe(false)
})

it('本地过滤保留祖先链，按 Enter 选择，输入法确认与 Escape 不提交', async () => {
  const field = mount(ZTreeSelect, {
    props: { data, filterable: true, noMatchText: 'Nothing found' },
    global,
  })
  const input = field.get('input')
  await input.setValue('zz')
  expect(field.get('[role=status]').text()).toBe('Nothing found')
  await input.setValue('pEAR')
  expect(field.findAll('[role=treeitem]').map(item => item.text())).toEqual(['Fruit', 'Pear'])
  expect(input.attributes('aria-activedescendant')).toBe(field.findAll('[role=treeitem]')[1]!.attributes('id'))
  await input.trigger('keydown', { key: 'Enter', isComposing: true })
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    [2],
  ])
  await input.setValue('Apple')
  await input.trigger('keydown', { key: 'Escape' })
  expect(input.attributes('aria-expanded')).toBe('false')
  expect(field.emitted('change')).toHaveLength(1)
})

it('父节点勾选只提交可选叶子，多选保持展开并允许移除标签', async () => {
  const field = mount(ZTreeSelect, {
    props: {
      data,
      modelValue: [4],
      multiple: true,
      showCheckbox: true,
      defaultExpandAll: true,
    },
    global,
  })
  await field.get('input').trigger('keydown', { key: 'Enter' })
  await field.get('input[type=checkbox]').setValue(true)
  expect(field.emitted('update:modelValue')).toEqual([
    [
      [1, 2, 4],
    ],
  ])
  await field.setProps({
    modelValue: [1, 2, 4],
  })
  expect(field.get('[role=treeitem]').attributes('aria-checked')).toBe('mixed')
  await field.get('button[aria-label="Remove Pear"]').trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([
    [1, 4],
  ])
  expect(field.emitted('removeTag')).toEqual([
    [2],
  ])
})

it('多选关闭勾选框后按键增删选项，Tab 关闭，外部过滤由调用方决定', async () => {
  const filterMethod = vi.fn()
  const field = mount(ZTreeSelect, {
    props: {
      data,
      modelValue: [4],
      multiple: true,
      filterable: true,
      filterMethod,
    },
    global,
  })
  const input = field.get('input')
  await input.setValue('x')
  expect(filterMethod).toHaveBeenCalledWith('x')
  await input.trigger('keydown', { key: 'ArrowDown' })
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    [[]],
  ])
  await input.trigger('keydown', { key: 'Tab' })
  expect(input.attributes('aria-expanded')).toBe('false')
})
