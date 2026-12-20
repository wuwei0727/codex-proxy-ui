import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import FormItem from '../../form/components/FormItem.vue'
import Form from '../../form/Form.vue'
import { ZCheckbox as Checkbox, ZCheckboxGroup as CheckboxGroup } from '../index'

it('嵌套复选框按值类型增删，保留未展示的选中值并遵守上下限', async () => {
  const original = ['hidden', '0']
  const group = mount(CheckboxGroup, {
    props: {
      modelValue: original,
      min: 1,
      max: 3,
      ariaLabel: '账号分组',
    },
    slots: {
      default: () => h('div', [
        h(Checkbox, { value: '0', name: 'source', label: '文本' }),
        h(Checkbox, { value: 0 }, () => '数字'),
        h(Checkbox, { value: false, disabled: true, label: '禁用' }),
        h(Checkbox, { value: true, label: '布尔值' }),
      ]),
    },
  })
  expect(group.attributes('role')).toBe('group')
  expect(group.attributes('aria-label')).toBe('账号分组')
  expect(group.text()).toContain('数字')
  const inputs = group.findAll('input')
  expect(inputs.map(input => input.element.checked)).toEqual([true, false, false, false])
  expect(inputs[0]!.element.name).toBe('source')
  await inputs[1]!.setValue(true)
  expect(original).toEqual(['hidden', '0'])
  expect(group.emitted('change')).toEqual([
    [
      ['hidden', '0', 0],
    ],
  ])
  expect(group.emitted('update:modelValue')).toEqual(group.emitted('change'))
  expect(group.findAllComponents(Checkbox)[1]!.emitted('change')).toEqual([
    [true],
  ])
  expect(inputs[3]!.element.disabled).toBe(true)
  await inputs[0]!.setValue(false)
  expect(inputs[3]!.element.disabled).toBe(false)
  expect(inputs[2]!.element.disabled).toBe(true)
  expect(group.emitted('change')?.at(-1)).toEqual([
    ['hidden', 0],
  ])
  await group.setProps({
    modelValue: [0],
  })
  expect(inputs[1]!.element.disabled).toBe(true)
  expect(group.emitted('change')).toHaveLength(2)
})

it('使用字段映射，区分 false 与缺少值，整组禁用优先于单项启用', async () => {
  const group = mount(CheckboxGroup, {
    props: {
      tag: 'section',
      options: [
        { id: false, title: '关闭' },
        { id: 1, title: '其他', blocked: true },
      ],
      props: { value: 'id', label: 'title', disabled: 'blocked' },
    },
  })
  expect(group.element.tagName).toBe('SECTION')
  expect(group.classes()).toContain('z-checkbox-group')
  expect(group.text()).toContain('关闭')
  await group.get('input').setValue(true)
  expect(group.emitted('change')).toEqual([
    [
      [false],
    ],
  ])
  await group.setProps({ disabled: true })
  expect(group.attributes('aria-disabled')).toBe('true')
  expect(group.findAll('input:disabled')).toHaveLength(2)
  await group.setProps({ disabled: false, max: 0, modelValue: [] })
  expect(group.classes()).not.toContain('is-disabled')
  expect(group.findAll('.z-checkbox.is-disabled')).toHaveLength(2)
  expect(group.findAll('input:disabled')).toHaveLength(2)
})

it('账号分组按整个字段校验，保留标签、错误说明和表单聚焦', async () => {
  const model = reactive({
    ids: ['a'],
  })
  const form = mount(Form, {
    attachTo: document.body,
    props: {
      model,
      rules: {
        ids: {
          type: 'array',
          required: true,
          message: '至少选择一个分组',
          trigger: 'change',
        },
      },
    },
    slots: {
      default: () => h(FormItem, { prop: 'ids', label: '分组' }, () => h(CheckboxGroup, {
        'modelValue': model.ids,
        'onUpdate:modelValue': values => model.ids = values.map(String),
        'options': [
          { value: 'a', label: '生产' },
          { value: 'b', label: '测试' },
        ],
      })),
    },
  })
  await nextTick()
  const group = form.get('[role="group"]')
  expect(form.get(`#${group.attributes('aria-labelledby')}`).text()).toContain('分组')
  expect(form.find('input[required]').exists()).toBe(false)
  await form.get('input').setValue(false)
  await flushPromises()
  expect(form.emitted('validate')).toHaveLength(1)
  expect(group.attributes('aria-invalid')).toBe('true')
  expect(form.get(`#${group.attributes('aria-describedby')}`).text()).toContain('至少选择一个分组')
  form.vm.getField('ids')?.focus()
  expect(document.activeElement).toBe(form.get('input').element)
  await form.findAll('input')[1]!.setValue(true)
  await flushPromises()
  expect(group.attributes('aria-invalid')).toBeUndefined()
  expect(model.ids).toEqual(['b'])
  model.ids = []
  await flushPromises()
  expect(group.attributes('aria-invalid')).toBe('true')
  expect(form.getComponent(CheckboxGroup).emitted('change')).toHaveLength(2)
})

it('按钮选项传递原生名称并按对象内容匹配和取消选中', async () => {
  const group = mount(CheckboxGroup, {
    props: {
      modelValue: [
        { id: 1 },
      ],
      type: 'button',
      fill: 'blue',
      textColor: 'white',
      options: [
        {
          label: '自定义',
          name: 'type',
          value: { id: 1 },
        },
      ],
    },
  })
  const input = group.get('input')
  expect(input.element.name).toBe('type')
  expect(input.element.checked).toBe(true)
  expect(group.get('label').element.style.backgroundColor).toBe('blue')
  await input.setValue(false)
  expect(group.emitted('change')).toEqual([
    [[]],
  ])
  expect(group.get('label').element.style.backgroundColor).toBe('')
})
