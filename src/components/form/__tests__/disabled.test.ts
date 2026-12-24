import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import Button from '../../button/Button.vue'
import Checkbox from '../../checkbox/Checkbox.vue'
import ColorPicker from '../../color-picker/ColorPicker.vue'
import DatePicker from '../../date-picker/DatePicker.vue'
import IconButton from '../../icon-button/IconButton.vue'
import IconPicker from '../../icon-picker/IconPicker.vue'
import InputNumber from '../../input-number/InputNumber.vue'
import InputTag from '../../input-tag/InputTag.vue'
import Input from '../../input/Input.vue'
import Radio from '../../radio/Radio.vue'
import Segmented from '../../segmented/Segmented.vue'
import Select from '../../select/Select.vue'
import Slider from '../../slider/Slider.vue'
import Switch from '../../switch/Switch.vue'
import Textarea from '../../textarea/Textarea.vue'
import FormItem from '../components/FormItem.vue'
import Form from '../Form.vue'

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
]

it('表单动态禁用全部控件，显式 true 和 false 优先，移除属性后恢复继承', async () => {
  const local = reactive<{ disabled?: boolean }>({})
  const form = mount(Form, {
    slots: {
      default: () => [
        h(FormItem, { label: '名称' }, () => h(Input, { ...local })),
        h(Textarea, { ...local }),
        h(InputNumber, { ...local, modelValue: 5 }),
        h(InputTag, { ...local }),
        h(Select, { ...local, options, modelValue: 'a' }),
        h(Checkbox, { ...local }),
        h(Radio, { ...local, modelValue: 'a', value: 'b' }),
        h(Switch, { ...local }),
        h(Slider, { ...local, modelValue: 50 }),
        h(Segmented, { ...local, options, modelValue: 'a' }),
        h(ColorPicker, { ...local, modelValue: '#2563EB' }),
        h(DatePicker, { ...local }),
        h(IconPicker, { ...local, options: [] }),
        h(Button, { ...local }, () => '提交'),
        h(IconButton, { ...local, ariaLabel: '保存' }),
      ],
    },
  })

  function check(disabled: boolean) {
    const controls = form.findAll('input, textarea, button')
    expect(controls.length).toBeGreaterThanOrEqual(15)
    for (const control of controls)
      expect(control.element.hasAttribute('disabled'), control.element.outerHTML).toBe(disabled)
    for (const selector of [
      '.z-input',
      '.z-input-number',
      '.z-input-tag',
      '.z-textarea',
      '.z-slider',
      '.z-select',
    ])
      expect(form.get(selector).classes().includes('is-disabled'), selector).toBe(disabled)
  }

  check(false)
  await form.setProps({ disabled: true })
  check(true)
  expect(form.get('[role="radiogroup"]').attributes('aria-disabled')).toBe('true')
  expect(form.find('[role="radio"][tabindex="0"]').exists()).toBe(false)
  local.disabled = false
  await nextTick()
  check(false)
  expect(form.get('[role="radiogroup"]').attributes('aria-disabled')).toBeUndefined()
  expect(form.find('[role="radio"][tabindex="0"]').exists()).toBe(true)
  delete local.disabled
  await nextTick()
  check(true)
  local.disabled = true
  await form.setProps({ disabled: false })
  check(true)
})

it('显式启用控件仍保留加载、只读与选项自身的限制', () => {
  const form = mount(Form, {
    props: { disabled: true },
    slots: {
      default: () => [
        h(Button, { disabled: false, loading: true }),
        h(Switch, { disabled: false, loading: true }),
        h(InputNumber, { disabled: false, readonly: true, modelValue: 5 }),
        h(Segmented, {
          disabled: false,
          options: [
            options[0]!,
            { ...options[1]!, disabled: true },
          ],
          modelValue: 'a',
        }),
      ],
    },
  })
  expect(form.findAll('button:not([disabled])')).toHaveLength(1)
  expect(form.get('button:not([disabled])').text()).toBe('A')
  expect(form.get('input[type="checkbox"]').element.hasAttribute('disabled')).toBe(true)
  expect(form.get('input[type="number"]').attributes('readonly')).toBeDefined()
})

it.each([
  [
    'Select',
    () => h(Select, { options, modelValue: 'a' }),
  ],
  [
    'DatePicker',
    () => h(DatePicker),
  ],
  [
    'ColorPicker',
    () => h(ColorPicker, { modelValue: '#2563EB' }),
  ],
  [
    'IconPicker',
    () => h(IconPicker, { options: [] }),
  ],
] as const)('表单禁用时关闭 %s 的面板，恢复后可重新打开', async (_, field) => {
  const form = mount(Form, {
    slots: { default: field },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  const trigger = form.get('[aria-expanded]')
  await trigger.trigger('click')
  expect(trigger.attributes('aria-expanded')).toBe('true')
  await form.setProps({ disabled: true })
  expect(trigger.attributes('aria-expanded')).toBe('false')
  await form.setProps({ disabled: false })
  expect(trigger.attributes('aria-expanded')).toBe('false')
  await trigger.trigger('click')
  expect(trigger.attributes('aria-expanded')).toBe('true')
})

it('显式启用图标选择器时，面板中的搜索框也可编辑', async () => {
  const form = mount(Form, {
    props: { disabled: true },
    slots: {
      default: () => h(IconPicker, { disabled: false, options: [] }),
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await nextTick()
  await form.get('[aria-haspopup="dialog"]').trigger('click')
  expect(form.get('input').attributes('disabled')).toBeUndefined()
})
