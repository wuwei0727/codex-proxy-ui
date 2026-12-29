import type { DatePickerType } from '../types'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import ja from '../../../locale/lang/ja'
import DatePicker from '../DatePicker.vue'

const anchor = new Date(2024, 0, 15, 12)
const modes: Array<[DatePickerType, string, string]> = [
  ['date', '2024-01-16', '2024-01-16'],
  ['dates', '2024-01-16', '2024-01-16'],
  ['datetime', '2024-01-16', '2024-01-16'],
  ['week', '2024-01-16', '2024-01-14'],
  ['month', '2024-02', '2024-02-01'],
  ['months', '2024-02', '2024-02-01'],
  ['quarter', '2024-Q2', '2024-04-01'],
  ['quarters', '2024-Q2', '2024-04-01'],
  ['year', '2025', '2025-01-01'],
  ['years', '2025', '2025-01-01'],
]

it.each(modes)('selects a calendar cell in %s mode and serializes its value', async (type, label, expected) => {
  const field = mount(DatePicker, {
    props: {
      type,
      defaultValue: anchor,
      teleported: false,
      valueFormat: 'YYYY-MM-DD',
    },
  })
  field.vm.handleOpen()
  await nextTick()
  await field.get(`button[aria-label="${label}"]`).trigger('click')
  const multiple = ['dates', 'months', 'years', 'quarters'].includes(type)
  expect(field.emitted('update:modelValue')?.at(-1)).toEqual([
    multiple
      ? [expected]
      : expected,
  ])
  if (multiple) {
    await field.get(`button[aria-label="${label}"]`).trigger('click')
    expect(field.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  }
})

it('切换到日语时同步日历和操作文案，保持已选日期与序列化格式', async () => {
  const field = mount(DatePicker, {
    props: { modelValue: '2024-01-15', valueFormat: 'YYYY-MM-DD', teleported: false },
  })
  field.vm.handleOpen()
  await nextTick()
  await field.setProps({ locale: ja })
  expect(field.get('[aria-label="月を選択"]').text()).toBe('1月')
  expect(field.findAll('[role="columnheader"]').map(day => day.text())).toEqual(['日', '月', '火', '水', '木', '金', '土'])
  expect(field.get('.is-selected button').attributes('aria-label')).toBe('2024-01-15')
  expect(field.emitted('update:modelValue')).toBeUndefined()
  await field.get('button[aria-label="2024-01-16"]').trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    ['2024-01-16'],
  ])
})

const ranges: Array<[DatePickerType, string, string]> = [
  ['daterange', '2024-01-16', '2024-01-18'],
  ['datetimerange', '2024-01-16', '2024-01-18'],
  ['monthrange', '2024-02', '2024-03'],
  ['yearrange', '2025', '2026'],
  ['quarterrange', '2024-Q2', '2024-Q3'],
]
it.each(ranges)('orders reversed endpoints in %s and publishes only complete ranges', async (type, earlier, later) => {
  const field = mount(DatePicker, {
    props: {
      type,
      defaultValue: anchor,
      teleported: false,
      singlePanel: true,
      valueFormat: 'YYYY-MM-DD',
    },
  })
  field.vm.handleOpen()
  await nextTick()
  await field.get(`button[aria-label="${later}"]`).trigger('click')
  await field.get(`button[aria-label="${earlier}"]`).trigger('mouseenter')
  expect(field.get('.z-date-picker__cell.is-in-range.is-start button').attributes('aria-label')).toBe(earlier)
  expect(field.get('.z-date-picker__cell.is-selected.is-end button').attributes('aria-label')).toBe(later)
  expect(field.emitted('update:modelValue')).toBeUndefined()
  await field.get(`button[aria-label="${earlier}"]`).trigger('click')
  const range = field.emitted<[string[]]>('update:modelValue')!.at(-1)![0]
  expect(range).toHaveLength(2)
  expect(range[0]! < range[1]!).toBe(true)
  expect(field.emitted('calendarChange')).toHaveLength(2)
})

it('honors disabled dates, shortcut callbacks, clear values and readonly mode', async () => {
  const field = mount(DatePicker, {
    props: {
      teleported: false,
      defaultValue: anchor,
      valueFormat: 'YYYY-MM-DD',
      disabledDate: date => date.getDate() === 20,
      shortcuts: [
        {
          text: 'Reference',
          value: () => anchor,
        },
      ],
      valueOnClear: () => '',
    },
  })
  field.vm.handleOpen()
  await nextTick()
  expect(field.get('button[aria-label="2024-01-20"]').attributes('disabled')).toBeDefined()
  await field.findAll('button').find(button => button.text() === 'Reference')!.trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    ['2024-01-15'],
  ])
  await field.setProps({ modelValue: '2024-01-15' })
  await field.get('button[aria-label^="Clear"]').trigger('click')
  expect(field.emitted('clear')).toHaveLength(1)
  expect(field.emitted('update:modelValue')?.at(-1)).toEqual([''])
  await field.setProps({ readonly: true })
  field.vm.handleOpen()
  await nextTick()
  expect(field.get('input').attributes('aria-expanded')).toBe('false')
})

it('parses typed display dates, restores invalid input and emits the configured storage format', async () => {
  const field = mount(DatePicker, {
    props: {
      modelValue: '2024-01-15',
      format: 'DD/MM/YYYY',
      valueFormat: 'YYYY-MM-DD',
      teleported: false,
    },
  })
  const input = field.get('input')
  expect(input.element.value).toBe('15/01/2024')
  await input.trigger('keydown', { key: 'Enter', keyCode: 229 })
  expect(input.attributes('aria-expanded')).toBe('false')
  await input.setValue('invalid')
  await input.trigger('blur')
  expect(field.emitted('update:modelValue')).toBeUndefined()
  expect(input.element.value).toBe('15/01/2024')
  await input.setValue('29/02/2024')
  await input.trigger('blur')
  expect(field.emitted('update:modelValue')).toEqual([
    ['2024-02-29'],
  ])
})

it('applies default time and edits the time independently of the selected day', async () => {
  const field = mount(DatePicker, {
    props: {
      type: 'datetime',
      defaultValue: anchor,
      defaultTime: new Date(2000, 0, 1, 9, 30),
      teleported: false,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  })
  field.vm.handleOpen()
  await nextTick()
  await field.get('button[aria-label="2024-01-16"]').trigger('click')
  const time = field.get<HTMLInputElement>('input[aria-label="Select time"]')
  expect(time.element.value).toBe('09:30:00')
  await time.trigger('focus')
  expect(field.findAll('.z-date-picker__time-field.is-open .z-date-picker__time-panel .z-time-column__option.is-selected').map(option => option.text())).toEqual(['09', '30', '00'])
  const [hours, minutes, seconds] = field.findAll('[role=listbox]')
  await hours!.trigger('keydown', { key: 'ArrowDown' })
  await minutes!.trigger('keydown', { key: 'Home' })
  await seconds!.trigger('keydown', { key: 'End' })
  expect(time.element.value).toBe('10:00:59')
  await time.setValue('18:45:12')
  await time.trigger('keydown', { key: 'Enter', isComposing: true })
  await time.trigger('keydown', { key: 'Enter', keyCode: 229 })
  expect(time.attributes('aria-expanded')).toBe('true')
  await time.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('update:modelValue')?.at(-1)).toEqual(['2024-01-16 18:45:12'])
  await field.findAll('button').find(button => button.text() === 'Confirm')!.trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual(['2024-01-16 18:45:12'])
})

it.each([false, true])('navigates range panels with unlinkPanels=%s and reports the displayed months', async (unlinkPanels) => {
  const field = mount(DatePicker, {
    props: {
      type: 'daterange',
      defaultValue: anchor,
      unlinkPanels,
      teleported: false,
      showWeekNumber: true,
      cellClassName: date => date.getDate() === 15
        ? 'payday'
        : '',
    },
  })
  field.vm.handleOpen()
  await nextTick()
  const monthLabels = () => field.findAll('[role=grid]').map(grid => grid.attributes('aria-label'))
  expect(monthLabels()).toEqual(['2024 January', '2024 February'])
  expect(field.get('.z-date-picker__cell.payday .z-date-picker__cell-button').attributes('aria-label')).toBe('2024-01-15')
  await field.findAll('button[aria-label="Next month"]')[1]!.trigger('click')
  expect(monthLabels()).toEqual([
    unlinkPanels ? '2024 January' : '2024 February',
    '2024 March',
  ])
  expect(field.emitted('panelChange')).toHaveLength(1)
})
