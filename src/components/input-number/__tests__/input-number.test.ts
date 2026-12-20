import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import InputNumber from '../InputNumber.vue'

it('steps decimal values precisely and stops at the configured bounds', async () => {
  const field = mount(InputNumber, {
    props: {
      modelValue: 0.1,
      min: 0.1,
      max: 0.3,
      step: 0.1,
      controls: true,
      unit: 'ms',
    },
  })
  const [minus, plus] = field.findAll('button')
  expect(minus!.element.disabled).toBe(true)
  await plus!.trigger('click')
  expect(field.emitted('change')).toEqual([
    [0.2],
  ])
  await field.setProps({ modelValue: 0.2 })
  await plus!.trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([0.3])
  await field.setProps({ modelValue: 0.3 })
  expect(plus!.element.disabled).toBe(true)
  expect(field.text()).toContain('ms')
})

it('rounds and clamps commits, restores an empty draft, and supports readonly', async () => {
  const field = mount(InputNumber, {
    props: {
      modelValue: 4,
      precision: 1,
      max: 6,
      controls: false,
    },
  })
  const input = field.get('input')
  await input.setValue('4.67')
  await input.setValue('12')
  expect(field.emitted('change')).toEqual([
    [4.7],
    [6],
  ])
  await field.setProps({ modelValue: 6 })
  await input.setValue('')
  expect(input.element.value).toBe('6')
  expect(field.find('button').exists()).toBe(false)
  await field.setProps({ readonly: true })
  expect(input.element.readOnly).toBe(true)
})

it('只在提交时清空可空值，空值可从零步进并遵守边界', async () => {
  const field = mount(InputNumber<number | null>, {
    props: { modelValue: 7, valueOnClear: null, min: 2 },
  })
  const input = field.get('input')
  input.element.value = ''
  await input.trigger('input')
  expect(field.emitted('input')).toEqual([
    [''],
  ])
  expect(field.emitted('update:modelValue')).toBeUndefined()
  await input.trigger('change')
  await input.trigger('blur')
  expect(field.emitted('update:modelValue')).toEqual([
    [null],
  ])
  expect(field.emitted('change')).toEqual([
    [null],
  ])
  await field.setProps({ modelValue: null })
  expect(input.element.value).toBe('')
  await field.findAll('button')[1]!.trigger('click')
  expect(field.emitted('change')?.at(-1)).toEqual([2])
})

it.each([
  ['min', 1],
  ['max', 10],
  [0, 1],
  [5, 5],
] as const)('清空按 %s 提交并限制范围', async (valueOnClear, expected) => {
  const field = mount(InputNumber, {
    props: {
      modelValue: 4,
      valueOnClear,
      min: 1,
      max: 10,
    },
  })
  await field.get('input').setValue('')
  expect(field.emitted('change')).toEqual([
    [expected],
  ])
})

it('严格步长在提交和步进时对齐小数与科学计数法，最后应用边界', async () => {
  const field = mount(InputNumber, {
    props: {
      modelValue: 0,
      step: 0.1,
      stepStrictly: true,
      max: 0.34,
    },
  })
  const input = field.get('input')
  await input.setValue('0.15')
  await input.trigger('keydown', { key: 'ArrowUp' })
  await field.findAll('button')[1]!.trigger('click')
  await field.setProps({ step: 1e-7 })
  await input.setValue('-2.6e-7')
  expect(field.emitted('change')).toEqual([
    [0.2],
    [0.3],
    [0.34],
    [-3e-7],
  ])
})

it('格式化展示与编辑分开，保留中间态，无效内容恢复上次提交值', async () => {
  const field = mount(InputNumber, {
    props: {
      modelValue: 1200,
      formatter: value => Number(value).toLocaleString('en-US'),
      parser: value => value.replaceAll(',', ''),
      unit: 'USD',
    },
    slots: { prefix: '$', suffix: '/月' },
  })
  const input = field.get('input')
  expect(field.text()).toBe('$/月')
  expect(input.element.value).toBe('1,200')
  for (const text of ['-', '-1,250.', '-1,250.50']) {
    input.element.value = text
    await input.trigger('input')
    expect(input.element.value).toBe(text)
    expect(field.emitted('change')).toBeUndefined()
  }
  await input.trigger('blur')
  expect(input.element.value).toBe('-1,250.5')
  await input.setValue('35e')
  expect(input.element.value).toBe('-1,250.5')
  expect(field.emitted('change')).toEqual([
    [-1250.5],
  ])
  await input.trigger('keydown', { key: 'ArrowDown' })
  expect(input.element.value).toBe('-1,251.5')
  await field.setProps({ modelValue: 4300 })
  expect(input.element.value).toBe('4,300')
})

it('程序设置空值或替换格式化函数仅刷新展示，禁用和只读时忽略步进', async () => {
  const field = mount(InputNumber<number | null>, {
    props: {
      modelValue: null,
      formatter: value => `$ ${value}`,
      disabled: true,
    },
  })
  const input = field.get('input')
  expect(input.element.value).toBe('')
  await input.trigger('keydown', { key: 'ArrowDown' })
  await field.setProps({ disabled: false, readonly: true, modelValue: 8 })
  expect(input.element.value).toBe('$ 8')
  await input.trigger('keydown', { key: 'ArrowUp' })
  await field.setProps({
    formatter: value => `${value}%`,
  })
  expect(input.element.value).toBe('8%')
  expect(field.emitted('change')).toBeUndefined()
})
