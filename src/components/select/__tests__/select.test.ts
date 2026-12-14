import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Select from '../Select.vue'

const options = [
  { value: 'a', label: '第一项', description: '第一项说明' },
  { value: 'b', label: '第二项', description: '第二项说明' },
]

it('选择搜索结果后回显主标签，仅在选项中展示说明', async () => {
  const field = mount(Select, {
    props: { filterable: true, modelValue: undefined, options },
    global: { stubs: { teleport: true } },
  })
  await field.get('input').setValue('第二')
  const option = field.get('[role=option]')
  expect(option.text()).toContain('第二项说明')
  await option.trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([['b']])
  await field.setProps({ modelValue: 'b' })
  expect(field.get('input').element.placeholder).toBe('第二项')
  expect(field.text()).not.toContain('第二项说明')
})

it('远程请求期间显示加载提示，请求完成后显示可选结果', async () => {
  const field = mount(Select, {
    attachTo: document.body,
    props: { remote: true, filterable: true, loading: true, loadingText: '正在查找', modelValue: undefined, options: [] },
    global: { stubs: { teleport: true } },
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
  const field = mount(Select<true>, { props: { multiple: true, options, modelValue: ['a', 'b'] } })
  await field.get('button[aria-label="Remove 第一项"]').trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([[['b']]])
  expect(field.emitted('removeTag')).toEqual([['a']])
})

it('debounces remote queries and cancels a pending query when closed', async () => {
  vi.useFakeTimers()
  try {
    const remoteMethod = vi.fn()
    const field = mount(Select, {
      props: { filterable: true, remote: true, debounce: 100, remoteMethod, options, modelValue: undefined },
      global: { stubs: { teleport: true } },
    })
    const input = field.get('input')
    await input.setValue('a')
    await input.setValue('ab')
    await vi.advanceTimersByTimeAsync(99)
    expect(remoteMethod).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(remoteMethod.mock.calls).toEqual([['ab']])
    await input.setValue('abc')
    await input.trigger('keydown', { key: 'Escape' })
    await vi.advanceTimersByTimeAsync(100)
    expect(remoteMethod).toHaveBeenCalledTimes(1)
    expect(field.emitted('queryChange')).toEqual([['a'], ['ab'], ['abc']])
  }
  finally {
    vi.useRealTimers()
  }
})

it('navigates past disabled options by keyboard and enforces the multiple limit', async () => {
  const field = mount(Select<true>, {
    props: { multiple: true, modelValue: ['a'], multipleLimit: 1, options: [...options, { label: 'Locked', value: 'c', disabled: true }] },
    global: { stubs: { teleport: true } },
  })
  const trigger = field.get('[role=combobox]')
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  const items = field.findAll('[role=option]')
  expect(items[1]!.attributes('disabled')).toBeDefined()
  await items[1]!.trigger('click')
  expect(field.emitted('change')).toBeUndefined()
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  await trigger.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([[[]]])
  await field.setProps({ modelValue: [] })
  expect(field.findAll('[role=option]')[1]!.attributes('disabled')).toBeUndefined()
  expect(field.findAll('[role=option]')[2]!.attributes('disabled')).toBeDefined()
  await trigger.trigger('keydown', { key: 'Tab' })
  expect(trigger.attributes('aria-expanded')).toBe('false')
})

it('distinguishes empty options from no matches and clears a single selection', async () => {
  const field = mount(Select, {
    props: { modelValue: 'a', filterable: true, clearable: true, options, noMatchText: 'No matches', noDataText: 'No options' },
    global: { stubs: { teleport: true } },
  })
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('clear')).toHaveLength(1)
  expect(field.emitted('change')).toEqual([[undefined]])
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
      props: { modelValue: undefined, options, remote: true, filterable: true, remoteMethod, debounce: 100 },
      global: { stubs: { teleport: true } },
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
