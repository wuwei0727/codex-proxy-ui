import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Collapse from '../Collapse.vue'
import CollapseItem from '../components/CollapseItem.vue'

function items() {
  return [
    h(CollapseItem, { name: 0, title: '统计' }, () => h('input')),
    h(CollapseItem, { name: 'locked', title: '只读', disabled: true }),
    h(CollapseItem, { name: '0', title: '记录' }),
  ]
}

it('受控展开严格区分名称类型，回写前保持原状，外部更新不重复触发事件', async () => {
  const modelValue = [0]
  const group = mount(Collapse, {
    props: { modelValue },
    slots: { default: items },
    attachTo: document.body,
  })
  const [first, locked, last] = group.findAll('button')
  const region = group.get('[role="region"]')
  expect(group.get('.z-collapse-item.is-disabled .z-collapse-item__header').element).toBe(locked!.element)
  expect(first!.attributes('aria-controls')).toBe(region.attributes('id'))
  expect(region.attributes('aria-labelledby')).toBe(first!.attributes('id'))
  expect(first!.attributes('aria-expanded')).toBe('true')
  expect(locked!.element.disabled).toBe(true)
  await locked!.trigger('click')
  await last!.trigger('click')
  expect(group.emitted('update:modelValue')).toEqual([
    [
      [0, '0'],
    ],
  ])
  expect(group.emitted('change')).toEqual([
    [
      [0, '0'],
    ],
  ])
  expect(modelValue).toEqual([0])
  expect(group.get('.z-collapse-item.is-active .z-collapse-item__panel').element).toBe(region.element)
  expect(last!.attributes('aria-expanded')).toBe('false')
  group.get('input').element.focus()
  await group.setProps({
    modelValue: ['0'],
  })
  expect(document.activeElement).toBe(first!.element)
  expect(region.attributes('aria-hidden')).toBe('true')
  expect(region.element.hasAttribute('inert')).toBe(true)
  expect(last!.attributes('aria-expanded')).toBe('true')
  expect(group.get('.z-collapse-item.is-active .z-collapse-item__title').text()).toBe('记录')
  expect(group.emitted('change')).toHaveLength(1)
})

it('手风琴始终只展开一项，再次点击收起，未绑定时独立管理状态', async () => {
  const group = mount(Collapse, {
    props: { accordion: true },
    slots: { default: items },
  })
  const [first, , last] = group.findAll('button')
  await last!.trigger('click')
  await first!.trigger('click')
  expect(first!.attributes('aria-expanded')).toBe('true')
  expect(last!.attributes('aria-expanded')).toBe('false')
  await first!.trigger('click')
  expect(group.vm.activeNames).toEqual([])
  expect(group.emitted('change')).toEqual([
    ['0'],
    [0],
    [''],
  ])
  group.vm.setActiveNames([0, '0'])
  await nextTick()
  expect(group.vm.activeNames).toEqual([0])
  expect(group.emitted('change')).toHaveLength(3)
})

it('方向键与首尾键只移动同组可用标题的焦点，不干扰嵌套面板', async () => {
  const group = mount(Collapse, {
    attachTo: document.body,
    slots: {
      default: () => [
        h(CollapseItem, { title: '外层' }, () => h(Collapse, null, { default: items })),
        ...items(),
      ],
    },
  })
  const [outer, nested, , nestedLast, first, , last] = group.findAll('button')
  await outer!.trigger('click')
  await outer!.trigger('keydown', { key: 'ArrowDown' })
  expect(document.activeElement).toBe(first!.element)
  await first!.trigger('keydown', { key: 'ArrowDown' })
  expect(document.activeElement).toBe(last!.element)
  await last!.trigger('keydown', { key: 'Home' })
  expect(document.activeElement).toBe(outer!.element)
  await outer!.trigger('keydown', { key: 'ArrowUp' })
  expect(document.activeElement).toBe(last!.element)
  await nested!.trigger('keydown', { key: 'End' })
  expect(document.activeElement).toBe(nestedLast!.element)
  expect(group.emitted('change')).toHaveLength(1)
})

it('标题与图标插槽同步反映状态，面板收起后保留输入', async () => {
  const group = mount(Collapse, {
    slots: {
      default: () => h(CollapseItem, null, {
        title: ({ isActive }: { isActive: boolean }) => isActive ? '隐藏' : '查看',
        icon: ({ isActive }: { isActive: boolean }) => isActive ? '-' : '+',
        default: () => h('input'),
      }),
    },
  })
  const button = group.get('button')
  expect(button.text()).toBe('查看+')
  await button.trigger('click')
  expect(button.text()).toBe('隐藏-')
  await group.get('input').setValue('保留')
  await button.trigger('click')
  await button.trigger('click')
  expect(group.get('input').element.value).toBe('保留')
})

it('拒绝与等待期间失效的操作不更新模型，同一项不会重复请求确认', async () => {
  let resolve!: (value: boolean) => void
  const promise = new Promise<boolean>((done) => {
    resolve = done
  })
  const beforeCollapse = vi.fn((): boolean | Promise<boolean> => false)
    .mockReturnValueOnce(promise)
    .mockImplementationOnce(() => Promise.reject(new Error('取消')))
  const group = mount(Collapse, {
    props: { beforeCollapse },
    slots: { default: items },
  })
  const first = group.get('button')
  await first.trigger('click')
  await first.trigger('click')
  expect(beforeCollapse).toHaveBeenCalledTimes(1)
  expect(first.attributes('aria-busy')).toBe('true')
  await group.setProps({
    modelValue: ['0'],
  })
  resolve(true)
  await promise
  await first.trigger('click')
  await first.trigger('click')
  expect(beforeCollapse).toHaveBeenCalledTimes(3)
  expect(group.emitted('change')).toBeUndefined()
  await group.setProps({
    beforeCollapse: async () => true,
  })
  await first.trigger('click')
  expect(group.emitted('change')).toEqual([
    [
      ['0', 0],
    ],
  ])
})
