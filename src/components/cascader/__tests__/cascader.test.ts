import type { CascaderOption, Resolve } from '../types'
import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { Cascader, CascaderPanel } from '../index'

const options: CascaderOption[] = [
  {
    label: 'West',
    value: 'west',
    children: [
      { label: 'City', value: 0 },
      { label: 'Lake', value: 1, disabled: true },
    ],
  },
  {
    label: 'East',
    value: 'east',
    children: [
      { label: 'River', value: 0 },
    ],
  },
]

it('默认只选择叶节点，路径可以区分同名值，外部赋值不触发 change', async () => {
  const view = mount(CascaderPanel, {
    props: { options },
  })
  await view.get('[role=treeitem]').trigger('click')
  expect(view.emitted('expandChange')?.[0]).toEqual([
    ['west'],
  ])
  expect(view.emitted('change')).toBeUndefined()
  await view.findAll('[role=treeitem]')[2]!.trigger('click')
  expect(view.emitted('update:modelValue')?.[0]).toEqual([
    ['west', 0],
  ])
  expect(view.emitted('close')).toHaveLength(1)
  await view.setProps({
    modelValue: ['east', 0],
  })
  expect(view.vm.getCheckedNodes(true)[0]?.label).toBe('River')
  expect(view.emitted('change')).toHaveLength(1)
  view.vm.clearCheckedNodes()
  expect(view.emitted('change')?.at(-1)).toEqual([null])
})

it('多选联动子项并跳过禁用项，父级标签可以移除一组', async () => {
  const view = mount(Cascader, {
    props: {
      options,
      teleported: false,
      showCheckedStrategy: 'parent',
      props: { multiple: true },
    },
  })
  await view.get('input').trigger('click')
  await view.get('input[type=checkbox]').setValue(true)
  expect(view.emitted('change')?.[0]).toEqual([
    [
      ['west', 0],
    ],
  ])
  expect(view.vm.getCheckedNodes().map(node => node.label)).toEqual(['West', 'City'])
  expect(view.get('.z-cascader__tag').text()).toContain('West')
  await view.get('.z-cascader__tag button').trigger('click')
  expect(view.emitted('removeTag')?.[0]).toEqual([
    ['west'],
  ])
  expect(view.emitted('change')?.at(-1)).toEqual([[]])
})

it('严格模式支持选择父项、字段映射、只返回节点值', async () => {
  const view = mount(CascaderPanel, {
    props: {
      options: [
        {
          name: 'Team',
          id: 0,
          items: [
            { id: 1, name: 'User' },
          ],
        },
      ],
      props: {
        value: 'id',
        children: 'items',
        label: 'name',
        checkStrictly: true,
        emitPath: false,
      },
    },
  })
  await view.get('input[type=radio]').setValue(true)
  expect(view.emitted('change')?.[0]).toEqual([0])
  expect(view.emitted('close')).toBeUndefined()
  expect(view.vm.getCheckedNodes()[0]?.pathLabels).toEqual(['Team'])
})

it('懒加载失败可重试，较晚返回的旧分支不会替换当前列', async () => {
  const pending: Resolve[] = []
  const lazyLoad = vi.fn((_, resolve: Resolve, reject: () => void) => {
    if (!pending.length)
      reject()
    pending.push(resolve)
  })
  const view = mount(CascaderPanel, {
    props: {
      options: [
        { value: 'A' },
        { value: 'B' },
      ],
      props: { lazy: true, lazyLoad },
    },
  })
  const [a, b] = view.findAll('[role=treeitem]')
  await a!.trigger('click')
  await a!.trigger('click')
  await b!.trigger('click')
  pending[2]!([
    { value: 'B-1', leaf: true },
  ])
  await nextTick()
  pending[1]!([
    { value: 'A-1', leaf: true },
  ])
  await nextTick()
  expect(view.text()).toContain('B-1')
  expect(view.text()).not.toContain('A-1')
})
