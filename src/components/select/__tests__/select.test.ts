import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import Select from '../Select.vue'

const options = [
  { value: 'a', label: '第一项', description: '第一项说明' },
  { value: 'b', label: '第二项', description: '第二项说明' },
]

it.each([false, true])('首尾和翻页定位跳过禁用项，回车才提交（搜索 %s）', async (filterable) => {
  const field = mount(Select, {
    props: {
      modelValue: undefined,
      filterable,
      options: Array.from({ length: 24 }, (_, i) => ({
        label: String(i),
        value: String(i),
        disabled: [0, 11, 12, 23].includes(i),
      })),
      teleported: false,
    },
  })
  const trigger = field.get('[role=combobox]')
  await trigger.trigger('keydown', { key: 'End' })
  expect(trigger.attributes('aria-expanded')).toBe('false')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  for (const [key, index] of [
    ['End', 22],
    ['PageUp', 10],
    ['Home', 1],
    ['PageDown', 13],
  ] as const) {
    await trigger.trigger('keydown', { key })
    expect(field.get('[role=option].is-active').text()).toBe(String(index))
  }
  await trigger.trigger('keydown', { key: 'Home', isComposing: true })
  expect(field.emitted('change')).toBeUndefined()
  await trigger.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    ['13'],
  ])
})

it('面板支持指定容器、局部挂载和独立的加载插槽', async () => {
  const target = document.createElement('div')
  const field = mount(Select, {
    props: {
      modelValue: undefined,
      options: [],
      appendTo: target,
      loading: true,
      popperStyle: { color: 'red' },
    },
    slots: {
      header: '标题',
      footer: '页脚',
      loading: '查询中',
      empty: '没有结果',
    },
  })
  await field.vm.open()
  const panel = target.querySelector<HTMLElement>('.z-select__dropdown')!
  expect(panel.style.color).toBe('red')
  expect(panel.textContent).toBe('标题查询中页脚')
  await field.setProps({ teleported: false, loading: false })
  expect(target.contains(panel)).toBe(false)
  expect(field.get('.z-select__dropdown').text()).toBe('标题没有结果页脚')
})

it('单选框随选中值切换占位文本和标签，筛选模式使用输入框原生占位', async () => {
  const field = mount(Select, {
    attrs: { class: 'account-filter' },
    props: { options, modelValue: undefined, placeholder: '选择账号' },
  })
  expect(field.classes()).toEqual(expect.arrayContaining(['z-select', 'account-filter']))
  const wrapper = field.get('.z-select__wrapper')
  expect(wrapper.get('.z-select__placeholder').text()).toBe('选择账号')
  expect(wrapper.get('.z-select__trigger').element.tagName).toBe('BUTTON')
  await field.setProps({ modelValue: 'a' })
  expect(wrapper.find('.z-select__placeholder').exists()).toBe(false)
  expect(wrapper.get('.z-select__label').text()).toBe('第一项')
  await field.setProps({ filterable: true, modelValue: undefined })
  expect(wrapper.find('.z-select__placeholder').exists()).toBe(false)
  expect(wrapper.get('input.z-select__trigger').attributes('placeholder')).toBe('选择账号')
})

it('只在传送到页面主体的面板上合并并更新实例类名', async () => {
  const field = mount(Select, {
    attachTo: document.body,
    props: {
      options,
      modelValue: undefined,
      popperClass: [
        'account-picker',
        { compact: true },
      ],
    },
  })
  await field.get('[role=combobox]').trigger('click')
  const panel = document.querySelector('.z-select__dropdown.account-picker.compact')!
  expect(panel.classList[0]).toBe('z-select__dropdown')
  expect(panel.querySelectorAll('.z-select__option')).toHaveLength(2)
  expect(panel.querySelector('[role=option]')?.classList[0]).toBe('z-select__option')
  expect(field.element.contains(panel)).toBe(false)
  expect(field.classes()).not.toContain('account-picker')
  await field.setProps({ popperClass: 'group-picker' })
  expect(panel.matches('.z-select__dropdown.group-picker')).toBe(true)
  expect(panel.classList.contains('account-picker')).toBe(false)
  field.unmount()
  expect(panel.isConnected).toBe(false)
})

it('选择搜索结果后回显主标签，仅在选项中展示说明', async () => {
  const field = mount(Select, {
    props: { filterable: true, modelValue: undefined, options },
    global: {
      stubs: { teleport: true },
    },
  })
  await field.get('input').setValue('第二')
  const option = field.get('[role=option]')
  expect(option.text()).toContain('第二项说明')
  await option.trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    ['b'],
  ])
  await field.setProps({ modelValue: 'b' })
  expect(field.get('input').element.placeholder).toBe('第二项')
  expect(field.text()).not.toContain('第二项说明')
})

it('远程请求期间显示加载提示，请求完成后显示可选结果', async () => {
  const field = mount(Select, {
    attachTo: document.body,
    props: {
      remote: true,
      filterable: true,
      loading: true,
      loadingText: '正在查找',
      modelValue: undefined,
      options: [],
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  await field.get('[role=combobox]').trigger('click')
  expect(field.get('[role=listbox]').attributes('aria-busy')).toBe('true')
  expect(field.get('[role=status]').text()).toBe('正在查找')
  expect(field.find('[role=option]').exists()).toBe(false)
  await field.setProps({ loading: false, options })
  expect(field.find('[role=status]').exists()).toBe(false)
  expect(field.findAll('[role=option]')).toHaveLength(2)
})

it('点标签的移除按钮只移除对应的选中值', async () => {
  const field = mount(Select<true>, {
    props: {
      multiple: true,
      options,
      modelValue: ['a', 'b'],
    },
  })
  await field.get('button[aria-label="Remove 第一项"]').trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    [
      ['b'],
    ],
  ])
  expect(field.emitted('removeTag')).toEqual([
    ['a'],
  ])
})

it('debounces remote queries and cancels a pending query when closed', async () => {
  vi.useFakeTimers()
  try {
    const remoteMethod = vi.fn()
    const field = mount(Select, {
      props: {
        filterable: true,
        remote: true,
        debounce: 100,
        remoteMethod,
        options,
        modelValue: undefined,
      },
      global: {
        stubs: { teleport: true },
      },
    })
    const input = field.get('input')
    await input.setValue('a')
    await input.setValue('ab')
    await vi.advanceTimersByTimeAsync(99)
    expect(remoteMethod).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(remoteMethod.mock.calls).toEqual([
      ['ab'],
    ])
    await input.setValue('abc')
    await input.trigger('keydown', { key: 'Escape' })
    await vi.advanceTimersByTimeAsync(100)
    expect(remoteMethod).toHaveBeenCalledTimes(1)
    expect(field.emitted('queryChange')).toEqual([
      ['a'],
      ['ab'],
      ['abc'],
    ])
  }
  finally {
    vi.useRealTimers()
  }
})

it('多选值原地替换后同步更新选中项和数量限制', async () => {
  const modelValue = reactive(['a'])
  const field = mount(Select<true>, {
    props: {
      multiple: true,
      multipleLimit: 1,
      modelValue,
      options,
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await field.get('[role=combobox]').trigger('keydown', { key: 'ArrowDown' })
  expect(field.get('[role=option]').attributes('aria-selected')).toBe('true')
  modelValue.splice(0, 1, 'b')
  await nextTick()
  const items = field.findAll('[role=option]')
  expect(items[0]!.attributes('aria-selected')).toBe('false')
  expect(items[0]!.attributes('disabled')).toBeDefined()
  expect(items[1]!.attributes('aria-selected')).toBe('true')
  expect(items[1]!.attributes('disabled')).toBeUndefined()
})

it('navigates past disabled options by keyboard and enforces the multiple limit', async () => {
  const field = mount(Select<true>, {
    props: {
      multiple: true,
      modelValue: ['a'],
      multipleLimit: 1,
      options: [
        ...options,
        { label: 'Locked', value: 'c', disabled: true },
      ],
    },
    global: {
      stubs: { teleport: true },
    },
  })
  const trigger = field.get('[role=combobox]')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  const items = field.findAll('[role=option]')
  expect(field.classes()).toContain('is-open')
  expect(field.get('.z-select__dropdown .z-select__option.is-selected.is-active').element).toBe(items[0]!.element)
  expect(items[1]!.classes()).toContain('is-disabled')
  expect(items[1]!.attributes('disabled')).toBeDefined()
  await items[1]!.trigger('click')
  expect(field.emitted('change')).toBeUndefined()
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  await trigger.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    [[]],
  ])
  await field.setProps({ modelValue: [] })
  expect(field.findAll('[role=option]')[1]!.attributes('disabled')).toBeUndefined()
  expect(field.findAll('.z-select__option.is-disabled')).toHaveLength(1)
  expect(field.findAll('[role=option]')[2]!.attributes('disabled')).toBeDefined()
  await trigger.trigger('keydown', { key: 'Tab' })
  expect(trigger.attributes('aria-expanded')).toBe('false')
  expect(field.classes()).not.toContain('is-open')
})

it('distinguishes empty options from no matches and clears a single selection', async () => {
  const field = mount(Select, {
    props: {
      modelValue: 'a',
      filterable: true,
      clearable: true,
      options,
      noMatchText: 'No matches',
      noDataText: 'No options',
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('clear')).toHaveLength(1)
  expect(field.emitted('change')).toEqual([
    [undefined],
  ])
  await field.get('input').setValue('absent')
  expect(field.get('[role=listbox]').text()).toContain('No matches')
  await field.setProps({ options: [] })
  await field.get('input').setValue('')
  expect(field.get('[role=listbox]').text()).toContain('No options')
  await field.setProps({ noDataText: 'Add an option' })
  expect(field.get('[role=listbox]').text()).toContain('Add an option')
})

it.each(['disabled', 'unmounted'] as const)('cancels a scheduled remote search when %s', async (state) => {
  vi.useFakeTimers()
  try {
    const remoteMethod = vi.fn()
    const field = mount(Select, {
      props: {
        modelValue: undefined,
        options,
        remote: true,
        filterable: true,
        remoteMethod,
        debounce: 100,
      },
      global: {
        stubs: { teleport: true },
      },
    })
    await field.get('input').setValue('query')
    if (state === 'disabled')
      await field.setProps({ disabled: true })
    else
      field.unmount()
    await vi.advanceTimersByTimeAsync(200)
    expect(remoteMethod).not.toHaveBeenCalled()
  }
  finally {
    vi.useRealTimers()
  }
})

it('自定义过滤时由调用方提供选项，多选后可清空查询', async () => {
  const filterMethod = vi.fn()
  const field = mount(Select, {
    props: {
      modelValue: [],
      multiple: true,
      filterable: true,
      filterMethod,
      reserveKeyword: false,
      options,
    },
    global: {
      stubs: { teleport: true },
    },
  })
  const input = field.get('input')
  await input.setValue('custom')
  expect(field.findAll('[role=option]')).toHaveLength(2)
  await field.findAll('[role=option]')[0]!.trigger('click')
  expect(input.element.value).toBe('')
  expect(filterMethod.mock.calls).toEqual([
    ['custom'],
    [''],
  ])
  expect(field.emitted('change')).toEqual([
    [
      ['a'],
    ],
  ])
})

it('分组与普通项混排时按叶子项定位，筛选移除空组且不改变原选项', async () => {
  const locked = { label: '第二项', value: 'b' }
  const field = mount(Select, {
    props: {
      filterable: true,
      modelValue: 'a',
      options: [
        options[0]!,
        {
          label: '归档',
          disabled: true,
          options: [locked],
        },
        { label: '空组', options: [] },
        {
          label: '可用',
          options: [
            { label: '第三项', value: 'c', description: '测试' },
          ],
        },
      ],
    },
    slots: { option: '<template #option="{ option, index }">{{ index }} {{ option.label }}</template>' },
    global: {
      stubs: { teleport: true },
    },
  })
  const input = field.get('input')
  await input.trigger('keydown', { key: 'ArrowDown' })
  expect(field.findAll('[role=group]')).toHaveLength(2)
  expect(field.get('[aria-label="归档"] [role=option]').attributes('disabled')).toBeDefined()
  expect(locked).not.toHaveProperty('disabled')
  await input.trigger('keydown', { key: 'ArrowDown' })
  const active = field.get('[aria-label="可用"] [role=option]')
  expect(input.attributes('aria-activedescendant')).toBe(active.attributes('id'))
  expect(active.text()).toBe('2 第三项')
  await input.setValue('测试')
  expect(field.findAll('[role=group]')).toHaveLength(1)
  expect(field.get('[role=option]').text()).toBe('0 第三项')
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    ['c'],
  ])
})

it('创建项需主动选择，开启默认首项后可回车创建并回显到单选标签', async () => {
  const field = mount(Select, {
    props: {
      modelValue: undefined,
      options,
      filterable: true,
      allowCreate: true,
    },
    global: {
      stubs: { teleport: true },
    },
    slots: { label: '<template #label="{ label, value, index }"><b>{{ label }} / {{ value }} / {{ index }}</b></template>' },
  })
  const input = field.get('input')
  await input.setValue('新选项')
  expect(input.attributes('aria-activedescendant')).toBeUndefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toBeUndefined()
  await field.setProps({ defaultFirstOption: true })
  expect(input.attributes('aria-activedescendant')).toBe(field.get('[role=option]').attributes('id'))
  await input.setValue('新的选项')
  await input.trigger('keydown', { key: 'Enter', isComposing: true })
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('update:modelValue')).toEqual([
    ['新的选项'],
  ])
  await field.setProps({ modelValue: '新的选项' })
  expect(field.get('b').text()).toBe('新的选项 / 新的选项 / -1')
  await input.setValue('第一')
  expect(field.find('b').exists()).toBe(false)
  await input.setValue('第一项')
  expect(field.findAll('[role=option]')).toHaveLength(1)
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')?.at(-1)).toEqual(['a'])
  await field.setProps({ modelValue: 'a' })
  expect(field.get('b').text()).toBe('第一项 / a / 0')
})

it('多选创建后清空关键词，不重复创建，也不能绕过分组禁用和数量上限', async () => {
  const field = mount(Select<true>, {
    props: {
      modelValue: [],
      options: [
        { label: '归档', disabled: true, options },
      ],
      filterable: true,
      allowCreate: true,
      defaultFirstOption: true,
      multiple: true,
      multipleLimit: 1,
    },
    global: {
      stubs: { teleport: true },
    },
  })
  const input = field.get('input')
  for (const keyword of ['   ', '第一项', 'a']) {
    await input.setValue(keyword)
    await input.trigger('keydown', { key: 'Enter' })
    expect(field.emitted('change')).toBeUndefined()
  }
  await input.setValue('新分组')
  await field.get('[role=option]').trigger('click')
  expect(field.emitted('change')).toEqual([
    [
      ['新分组'],
    ],
  ])
  expect(input.element.value).toBe('')
  await field.setProps({
    modelValue: ['新分组'],
  })
  await input.setValue('新分组')
  expect(field.find('[role=option]').exists()).toBe(false)
  await input.setValue('另一分组')
  expect(field.get('[role=option]').attributes('disabled')).toBeDefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toHaveLength(1)
})

it('自定义多选标签接收全量数据，删除和清空保留被禁用的选项', async () => {
  const field = mount(Select<true>, {
    props: {
      multiple: true,
      clearable: true,
      collapseTags: true,
      modelValue: ['b', 'a'],
      options: [
        options[0]!,
        {
          label: '锁定',
          disabled: true,
          options: [options[1]!],
        },
      ],
    },
    slots: {
      tag: `<template #tag="{ data, selectDisabled, deleteTag }">
        <button v-for="item in data" :key="item.value" :disabled="selectDisabled" :data-tag="item.value" @click="deleteTag($event, item)">{{ item.currentLabel }} {{ item.isDisabled }}</button>
      </template>`,
    },
  })
  expect(field.get('[data-tag=b]').text()).toBe('第二项 true')
  expect(field.get('[data-tag=a]').text()).toBe('第一项 false')
  await field.get('[data-tag=b]').trigger('click')
  expect(field.emitted('removeTag')).toBeUndefined()
  await field.get('[data-tag=a]').trigger('click')
  expect(field.emitted('removeTag')).toEqual([
    ['a'],
  ])
  expect(field.emitted('change')).toEqual([
    [
      ['b'],
    ],
  ])
  expect(field.find('button[aria-label^="Clear"]').exists()).toBe(false)
  await field.setProps({
    modelValue: ['a', 'b'],
  })
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('clear')).toHaveLength(1)
  expect(field.emitted('change')?.at(-1)).toEqual([
    ['b'],
  ])
  await field.setProps({ disabled: true })
  expect(field.get('[data-tag=b]').attributes('disabled')).toBeDefined()
})

it('远程分页追加保留键盘定位，替换结果时保留已选标签且加载期间不可创建', async () => {
  const field = mount(Select<true>, {
    props: {
      modelValue: ['a'],
      multiple: true,
      remote: true,
      filterable: true,
      allowCreate: true,
      options: [
        { label: '常用', options },
      ],
    },
    slots: { label: '<template #label="{ label }"><b>{{ label }}</b></template>' },
    global: {
      stubs: { teleport: true },
    },
  })
  const input = field.get('input')
  await input.trigger('keydown', { key: 'ArrowDown' })
  await input.trigger('keydown', { key: 'ArrowDown' })
  await field.setProps({
    options: [
      {
        label: '常用',
        options: [
          ...options,
          { value: 'c', label: '第三项' },
        ],
      },
    ],
  })
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    [
      ['a', 'b'],
    ],
  ])
  await field.setProps({ options: [], loading: true })
  await input.setValue('新分组')
  expect(field.find('[role=option]').exists()).toBe(false)
  expect(field.get('b').text()).toBe('第一项')
  await field.setProps({
    loading: false,
    options: [
      { label: '新分组', value: 'new' },
    ],
  })
  expect(field.findAll('[role=option]')).toHaveLength(1)
  await field.get('[role=option]').trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([
    ['a', 'b', 'new'],
  ])
})

it('折叠标签提示与下拉面板使用相同的挂载和样式设置', async () => {
  const target = document.createElement('div')
  const field = mount(Select, {
    props: {
      options,
      modelValue: ['a', 'b'],
      multiple: true,
      collapseTags: true,
      collapseTagsTooltip: true,
      appendTo: target,
      popperClass: 'custom-tags',
      popperStyle: { color: 'red' },
    },
  })
  await nextTick()
  await field.get('.z-tag-overflow__trigger').trigger('click')
  const panel = target.querySelector<HTMLElement>('.custom-tags')!
  expect(panel.style.color).toBe('red')
  expect(panel.textContent).toContain('第二项')
})

it('未提供加载插槽时沿用空状态插槽中的加载提示', async () => {
  const field = mount(Select, {
    props: {
      modelValue: undefined,
      options: [],
      loading: true,
      teleported: false,
    },
    slots: { empty: '<span role="status">正在加载资源</span>' },
  })
  await field.vm.open()
  expect(field.get('[role=status]').text()).toBe('正在加载资源')
})
