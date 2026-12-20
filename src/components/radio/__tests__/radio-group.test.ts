import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import FormItem from '../../form/components/FormItem.vue'
import Form from '../../form/Form.vue'
import { ZRadio as Radio, ZRadioGroup as RadioGroup } from '../index'

it('按值类型区分单选项并隔离不同组的原生名称', async () => {
  const options = [
    { value: '0', label: '文本' },
    { value: 0, label: '数字' },
    { value: false, label: '否' },
  ]
  const form = mount(Form, {
    slots: {
      default: () => [
        h(RadioGroup, { options, ariaLabel: '来源' }),
        h(RadioGroup, { modelValue: 0 }, () => h('div', options.map(option => h(Radio, option)))),
      ],
    },
  })
  const [first, second] = form.findAllComponents(RadioGroup)
  expect(first!.attributes('aria-label')).toBe('来源')
  expect(first!.attributes('role')).toBe('radiogroup')
  expect(first!.find('input:checked').exists()).toBe(false)
  const inputs = second!.findAll('input')
  expect(inputs.map(input => input.element.checked)).toEqual([false, true, false])
  expect(inputs[0]!.element.name).toBeTruthy()
  expect(inputs.every(input => input.element.name === inputs[0]!.element.name)).toBe(true)
  expect(inputs[0]!.element.name).not.toBe(first!.get('input').element.name)
  await inputs[2]!.setValue(true)
  expect(second!.emitted('change')).toEqual([
    [false],
  ])
  expect(second!.emitted('update:modelValue')).toEqual([
    [false],
  ])
  expect(second!.findAllComponents(Radio)[2]!.emitted('change')).toEqual([
    [false],
  ])
  expect(first!.emitted('change')).toBeUndefined()
  await form.setProps({ disabled: true })
  expect(form.findAll('input:disabled')).toHaveLength(6)
})

it('映射选项字段，程序更新不触发用户事件，禁用项不能接收组焦点', async () => {
  const group = mount(RadioGroup, {
    attachTo: document.body,
    props: {
      modelValue: 'a',
      name: 'scope',
      options: [
        { id: 'a', title: '全部', readonly: true },
        { id: 'b', title: '部分' },
        { id: 'c', title: '其他' },
      ],
      props: { value: 'id', label: 'title', disabled: 'readonly' },
    },
  })
  const inputs = group.findAll('input')
  expect(inputs[0]!.element.disabled).toBe(true)
  expect(inputs[1]!.element.name).toBe('scope')
  group.vm.focus()
  expect(document.activeElement).toBe(inputs[1]!.element)
  await group.setProps({ modelValue: 'c', name: 'mode' })
  expect(inputs[2]!.element.name).toBe('mode')
  group.vm.focus()
  expect(document.activeElement).toBe(inputs[2]!.element)
  group.vm.blur()
  expect(document.activeElement).not.toBe(inputs[2]!.element)
  expect(group.emitted('change')).toBeUndefined()
})

it('焦点在组内移动不触发离开校验，离开整组时只触发一次', async () => {
  const config = reactive<{ validateEvent: boolean, ariaLabel?: string }>({ validateEvent: true })
  const form = mount(Form, {
    attachTo: document.body,
    props: {
      model: { type: '' },
      rules: {
        type: { required: true, trigger: 'blur', message: '选择类型' },
      },
    },
    slots: {
      default: () => h(FormItem, { prop: 'type', label: '类型' }, () => h(RadioGroup, {
        ...config,
        options: [
          { value: 1, label: '第一项' },
          { value: 2, label: '第二项' },
        ],
      })),
    },
  })
  await nextTick()
  const group = form.get('[role="radiogroup"]')
  expect(group.attributes('aria-required')).toBe('true')
  expect(form.get(`#${group.attributes('aria-labelledby')}`).text()).toContain('类型')
  const inputs = form.findAll('input')
  inputs[0]!.element.focus()
  inputs[1]!.element.focus()
  await flushPromises()
  expect(form.emitted('validate')).toBeUndefined()
  inputs[1]!.element.blur()
  await flushPromises()
  expect(form.emitted('validate')).toHaveLength(1)
  expect(group.attributes('aria-invalid')).toBe('true')
  config.validateEvent = false
  config.ariaLabel = '自定义名称'
  await nextTick()
  expect(group.attributes('aria-label')).toBe('自定义名称')
  expect(group.attributes('aria-labelledby')).toBeUndefined()
  inputs[0]!.element.focus()
  inputs[0]!.element.blur()
  await flushPromises()
  expect(form.emitted('validate')).toHaveLength(1)
})

it('按钮选项保留布尔值，切换后使用选中的背景和文字色', async () => {
  const group = mount(RadioGroup, {
    props: {
      modelValue: false,
      type: 'button',
      fill: 'blue',
      textColor: 'white',
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  })
  await group.get('input').setValue(true)
  expect(group.emitted('change')).toEqual([
    [true],
  ])
  expect(group.get('label').element.style.color).toBe('white')
  expect(group.classes()).toContain('z-radio-group--button')
  expect(group.get('.z-radio--button.is-checked .z-radio__label').text()).toBe('启用')
  expect(group.get('label').element.style.backgroundColor).toBe('blue')
})
