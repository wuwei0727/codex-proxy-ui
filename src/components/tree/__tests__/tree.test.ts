import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import { ZTree } from '..'

const data = [
  {
    id: 0,
    label: 'Root',
    children: [
      {
        id: 1,
        label: 'Branch',
        children: [
          { id: 2, label: 'Apple' },
          { id: 3, label: 'Pear' },
        ],
      },
      { id: 4, label: 'Plum', disabled: true },
    ],
  },
  {
    id: 5,
    label: 'Other',
    children: [
      { id: 6, label: 'Grape' },
    ],
  },
]
const base = { data, nodeKey: 'id' }

it('通过方向键进出子树，回车选中，折叠后焦点留在可见节点', async () => {
  const tree = mount(ZTree, {
    props: { ...base, highlightCurrent: true },
    attachTo: document.body,
  })
  tree.vm.focus()
  expect(document.activeElement).toBe(tree.element)
  const press = (key: string) => tree.trigger('keydown', { key })
  const active = () => document.getElementById(tree.attributes('aria-activedescendant')!)!
  expect(active().textContent).toBe('Root')
  await press('ArrowRight')
  await press('ArrowRight')
  expect(active().textContent).toBe('Branch')
  await press('ArrowRight')
  await press('ArrowDown')
  expect(active().getAttribute('aria-level')).toBe('3')
  await press('Enter')
  expect(active().getAttribute('aria-selected')).toBe('true')
  expect(tree.vm.getCurrentKey()).toBe(2)
  expect(tree.emitted('currentChange')?.[0]?.[0]).toMatchObject({ label: 'Apple' })
  await press('ArrowLeft')
  await press('ArrowLeft')
  expect(active().getAttribute('aria-expanded')).toBe('false')
  expect(tree.text()).not.toContain('Apple')
  await press('End')
  expect(active().textContent).toBe('Other')
  await press('Home')
  expect(active().textContent).toBe('Root')
  expect(tree.emitted('nodeCollapse')).toHaveLength(1)
})

it('手风琴只折叠兄弟，支持字段映射、初始展开与动态当前项', async () => {
  const tree = mount(ZTree, {
    props: {
      ...base,
      props: {
        label: (row, node) => `${node.level} ${row.label}`,
        class: row => ({ fruit: row.id === 2 }),
      },
      defaultExpandedKeys: [1],
      accordion: true,
    },
    slots: {
      default: ({ node }) => node.label,
    },
  })
  expect(tree.text()).toContain('3 Apple')
  expect(tree.get('.z-tree__children .z-tree__node.fruit .z-tree__label').text()).toBe('3 Apple')
  await tree.findAll('button').at(-1)!.trigger('click')
  expect(tree.text()).not.toContain('Apple')
  expect(tree.text()).toContain('2 Grape')
  expect(tree.emitted('nodeClick')).toBeUndefined()
  await tree.setProps({ currentNodeKey: 3 })
  expect(tree.vm.getCurrentNode()).toMatchObject({ id: 3 })
  expect(tree.text()).toContain('3 Pear')
  tree.vm.setCurrentKey(0)
  expect(tree.vm.getCurrentKey()).toBe(0)
})

it('父子勾选可逆，禁用叶子保留原状态，校验完整的勾选事件和半选状态', async () => {
  const tree = mount(ZTree, {
    props: {
      ...base,
      showCheckbox: true,
      defaultExpandAll: true,
      defaultCheckedKeys: [2],
    },
  })
  expect(tree.vm.getHalfCheckedKeys()).toEqual([0, 1])
  expect(tree.get('[role=treeitem]').attributes('aria-checked')).toBe('mixed')
  const items = tree.findAll('[role=treeitem]')
  await items[3]!.trigger('click')
  expect(items[1]!.classes()).toContain('is-checked')
  expect(items[0]!.classes()).toContain('is-indeterminate')
  expect(tree.vm.getCheckedKeys()).toEqual([1, 2, 3])
  expect(tree.vm.getCheckedKeys(true)).toEqual([2, 3])
  expect(tree.vm.getHalfCheckedKeys()).toEqual([0])
  expect(items[4]!.get('input').element.disabled).toBe(true)
  await items[4]!.trigger('click')
  expect(tree.emitted('check')).toHaveLength(1)
  await tree.get('input').setValue(true)
  expect(tree.vm.getCheckedKeys()).toEqual([])
  await tree.trigger('keydown', { key: ' ' })
  expect(tree.emitted('check')?.at(-1)?.[1]).toMatchObject({
    checkedKeys: [1, 2, 3],
    halfCheckedKeys: [0],
  })
  tree.vm.setChecked(2, false)
  expect(tree.vm.getCheckedKeys()).toEqual([3])
  tree.vm.setChecked(1, true)
  expect(tree.vm.getCheckedKeys(true)).toEqual([3])
  tree.vm.setChecked(1, true, true)
  expect(tree.vm.getCheckedKeys(true)).toEqual([2, 3])
  tree.vm.setCheckedKeys([4, 1])
  expect(tree.vm.getCheckedKeys()).toEqual([0, 1, 2, 3, 4])
})

it('严格模式按节点独立勾选，支持关闭点击叶子勾选', async () => {
  const tree = mount(ZTree, {
    props: {
      ...base,
      showCheckbox: true,
      defaultExpandAll: true,
      checkStrictly: true,
      checkOnClickLeaf: false,
      expandOnClickNode: false,
    },
  })
  await tree.findAll('[role=treeitem]')[2]!.trigger('click')
  expect(tree.vm.getCheckedKeys()).toEqual([])
  await tree.setProps({ checkOnClickNode: true })
  await tree.get('[role=treeitem]').trigger('click')
  expect(tree.vm.getCheckedKeys()).toEqual([0])
  expect(tree.vm.getHalfCheckedKeys()).toEqual([])
  tree.vm.setChecked(1, true, true)
  expect(tree.vm.getCheckedKeys()).toEqual([0, 1, 2, 3])
})

it('按自定义条件筛选，显示匹配路径，清空后保留勾选状态', async () => {
  const tree = mount(ZTree, {
    props: {
      ...base,
      filterNodeMethod: (query, row) => !query || row.id === query,
      defaultCheckedKeys: [2],
      emptyText: 'No result',
    },
  })
  tree.vm.filter(3)
  await nextTick()
  expect(tree.findAll('[role=treeitem]').map(item => item.text())).toEqual(['Root', 'Branch', 'Pear'])
  tree.vm.filter(42)
  await nextTick()
  expect(tree.get('[role=status]').text()).toBe('No result')
  tree.vm.filter('')
  await nextTick()
  expect(tree.vm.getCheckedKeys()).toEqual([2])
  expect(tree.text()).toContain('Other')
})
