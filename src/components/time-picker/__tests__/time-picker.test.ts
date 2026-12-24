import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import TimePicker from '../TimePicker.vue'

const clock = { format: 'HH:mm', valueFormat: 'HH:mm', teleported: false }

it('排班按分钟提交，输入时保留草稿，禁用时只显示外部值', async () => {
  const field = mount(TimePicker, {
    props: { ...clock, modelValue: '09:00', clearable: false },
  })
  const input = field.get('input')
  await input.trigger('focus')
  expect(field.findAll('[role=listbox]')).toHaveLength(2)
  expect(input.element.value).toBe('09:00')
  for (const text of [
    '',
    '24:00',
    '09:60',
    '9:30',
    '09:05:20',
  ]) {
    await input.setValue(text)
    await input.trigger('blur')
    expect(input.element.value).toBe('09:00')
  }
  await input.setValue('23:5')
  expect(input.element.value).toBe('23:5')
  expect(field.emitted('update:modelValue')).toBeUndefined()
  await input.setValue('23:59')
  await input.trigger('blur')
  expect(field.emitted('change')).toEqual([
    ['23:59'],
  ])
  await input.trigger('focus')
  await input.setValue('01:00')
  await field.setProps({ disabled: true, modelValue: '00:00' })
  expect(input.element.value).toBe('00:00')
  expect(input.element.disabled).toBe(true)
  expect(input.attributes('aria-expanded')).toBe('false')
  await field.setProps({ disabled: false, modelValue: '23:59' })
  expect(input.element.value).toBe('23:59')
  expect(field.emitted('update:modelValue')).toEqual([
    ['23:59'],
  ])
})

it('显示与绑定格式独立，按时分秒限制手输与滚轮选择', async () => {
  const field = mount(TimePicker, {
    props: {
      modelValue: '173000',
      valueFormat: 'HHmmss',
      teleported: false,
      disabledHours: () => [16],
      disabledMinutes: hour => hour === 17
        ? [29]
        : [],
      disabledSeconds: (hour, minute) => hour === 17 && minute === 30
        ? [1, 2]
        : [],
    },
  })
  const input = field.get('input')
  expect(input.element.value).toBe('17:30:00')
  for (const text of ['16:30:00', '17:29:30', '17:30:01']) {
    await input.setValue(text)
    await input.trigger('blur')
    expect(input.element.value).toBe('17:30:00')
  }
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('focus')
  const [hours, minutes, seconds] = field.findAll('[role=listbox]')
  expect(hours!.findAll('button')[16]!.element.disabled).toBe(true)
  expect(minutes!.findAll('button')[29]!.element.disabled).toBe(true)
  expect(seconds!.findAll('button')[1]!.element.disabled).toBe(true)
  await seconds!.trigger('keydown', { key: 'ArrowDown' })
  expect(input.element.value).toBe('17:30:03')
  await hours!.findAll('button')[18]!.trigger('click')
  expect(minutes!.findAll('button')[29]!.element.disabled).toBe(false)
  await minutes!.findAll('button')[29]!.trigger('click')
  await field.findAll('button').find(button => button.text() === 'Confirm')!.trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    ['182903'],
  ])
  expect(field.emitted('change')).toEqual([
    ['182903'],
  ])
})

it('键盘切换时间列、取消和确认，输入法组合不触发提交', async () => {
  const field = mount(TimePicker, {
    attachTo: document.body,
    props: {
      ...clock,
      modelValue: '18:30',
      editable: false,
      disabledHours: () => [0, 19],
      disabledMinutes: hour => hour === 20
        ? [30, 59]
        : [],
    },
  })
  const input = field.get('input')
  expect(input.element.readOnly).toBe(true)
  input.element.focus()
  await input.trigger('keydown', { key: 'ArrowDown' })
  await nextTick()
  const [hours, minutes] = field.findAll('[role=listbox]')
  expect(document.activeElement).toBe(hours!.element)
  await hours!.trigger('keydown', { key: 'ArrowDown' })
  expect(input.element.value).toBe('20:00')
  await hours!.trigger('keydown', { key: 'ArrowRight' })
  expect(document.activeElement).toBe(minutes!.element)
  await minutes!.trigger('keydown', { key: 'End' })
  expect(input.element.value).toBe('20:58')
  await minutes!.trigger('keydown', { key: 'Escape' })
  expect(input.element.value).toBe('18:30')
  expect(input.attributes('aria-expanded')).toBe('false')
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('keydown', { key: 'ArrowDown' })
  await nextTick()
  const first = field.get('[role=listbox]')
  await first.trigger('keydown', { key: 'Home' })
  await first.trigger('keydown', { key: 'Enter', keyCode: 229 })
  expect(field.emitted('change')).toBeUndefined()
  await first.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    ['01:30'],
  ])
  expect(input.attributes('aria-expanded')).toBe('false')
})

it('保留已有日期，在只读时禁止打开，支持显式清空', async () => {
  const field = mount(TimePicker, {
    props: {
      modelValue: new Date(2025, 1, 12, 8, 30),
      teleported: false,
      readonly: true,
    },
  })
  const input = field.get('input')
  field.vm.handleOpen()
  await nextTick()
  expect(input.attributes('aria-expanded')).toBe('false')
  await field.setProps({ readonly: false })
  await input.setValue('14:15:16')
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    [
      new Date(2025, 1, 12, 14, 15, 16),
    ],
  ])
  await field.get('button[aria-label="Clear input"]').trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([null])
  expect(field.emitted('clear')).toHaveLength(1)
})

it('空值可按默认时间初始化，关闭自动保存后失焦不回写', async () => {
  const field = mount(TimePicker, {
    props: {
      ...clock,
      defaultValue: new Date(2025, 0, 1, 8, 20),
      saveOnBlur: false,
    },
  })
  const input = field.get('input')
  await input.trigger('focus')
  expect(input.element.value).toBe('')
  await input.trigger('blur')
  expect(field.emitted('change')).toBeUndefined()
  await field.setProps({ saveOnBlur: true })
  await input.trigger('focus')
  expect(input.element.value).toBe('08:20')
  expect(field.find('button[aria-label="Clear input"]').exists()).toBe(false)
  await input.trigger('blur')
  expect(field.emitted('change')).toEqual([
    ['08:20'],
  ])
  expect(field.emitted('visibleChange')).toEqual([
    [true],
    [false],
    [true],
    [false],
  ])
})

it('关闭自动保存时失焦撤销编辑，主动确认仍可提交', async () => {
  const field = mount(TimePicker, {
    props: { ...clock, modelValue: '09:00', saveOnBlur: false },
  })
  const input = field.get('input')
  await input.trigger('focus')
  await input.setValue('09:15')
  await input.trigger('blur')
  expect(input.element.value).toBe('09:00')
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('focus')
  await input.setValue('09:30')
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    ['09:30'],
  ])
})

it('自定义空值独立于毫秒时间戳，只有点击清空图标时触发 clear', async () => {
  const field = mount(TimePicker, {
    props: {
      ...clock,
      modelValue: 1000,
      valueFormat: 'x',
      emptyValues: [0, false],
      valueOnClear: 0,
    },
  })
  const input = field.get('input')
  await input.setValue('')
  await input.trigger('blur')
  expect(field.emitted('change')).toEqual([
    [0],
  ])
  expect(field.emitted('clear')).toBeUndefined()
  expect(input.element.value).toBe('')
  await field.setProps({ modelValue: 2000, valueOnClear: false })
  await field.get('button[aria-label="Clear input"]').trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([false])
  expect(field.emitted('clear')).toHaveLength(1)
})
