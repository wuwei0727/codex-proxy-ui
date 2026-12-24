import { Circle, Square, Star } from '@lucide/vue'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { ref } from 'vue'
import { ZFormItem as FormItem } from '../../form'
import Form from '../../form/Form.vue'
import IconPicker from '../IconPicker.vue'

const options = [
  { value: 'circle', label: '圆形', icon: Circle },
  {
    value: 'square',
    label: '方形',
    icon: Square,
    disabled: true,
  },
  { value: 'star', label: '星形', icon: Star },
]

it('搜索名称与标识，输入法回车不选择，禁用项不能被回车选中', async () => {
  const field = mount(IconPicker, {
    props: { options },
    attachTo: document.body,
  })
  await flushPromises()
  await field.get('[aria-haspopup=dialog]').trigger('click')
  const panel = new DOMWrapper(document.body).get('.z-popover__panel')
  const input = panel.get('input')
  await input.setValue('方')
  expect(panel.findAll('[role=gridcell]')).toHaveLength(1)
  expect(panel.get('.z-icon-picker__panel .z-icon-picker__option.is-disabled').attributes('aria-label')).toBe('方形')
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toBeUndefined()
  await input.setValue('STAR')
  await input.trigger('keydown', { key: 'Enter', isComposing: true })
  expect(field.emitted('change')).toBeUndefined()
  await input.trigger('keydown', { key: 'Enter' })
  expect(field.emitted('change')).toEqual([
    ['star'],
  ])
  expect(field.get('[aria-haspopup=dialog]').attributes('aria-expanded')).toBe('false')
})

it('外部更新只回显，清空通知空值并显示调用方占位，禁用时不再打开', async () => {
  const field = mount(IconPicker, {
    props: {
      options,
      modelValue: 'star',
      placeholder: '请选择图标',
      clearable: true,
      clearLabel: '清空',
    },
    global: {
      stubs: { teleport: true },
    },
  })
  await field.setProps({ modelValue: 'circle' })
  expect(field.emitted('change')).toBeUndefined()
  await field.get('button[aria-label="清空"]').trigger('click')
  expect(field.emitted('update:modelValue')).toEqual([
    [undefined],
  ])
  expect(field.emitted('clear')).toEqual([[]])
  await field.setProps({ modelValue: undefined })
  expect(field.get('[aria-haspopup=dialog]').text()).toBe('请选择图标')
  await field.get('[aria-haspopup=dialog]').trigger('click')
  await field.setProps({ disabled: true })
  expect(field.get('[aria-haspopup=dialog]').attributes('aria-expanded')).toBe('false')
  await field.get('[aria-haspopup=dialog]').trigger('click')
  expect(field.find('[role=dialog]').exists()).toBe(false)
})

it('搜索不触发字段校验，清空已选值后关联必填错误', async () => {
  const host = mount({
    components: { Form, FormItem, IconPicker },
    setup: () => ({
      value: ref({ icon: 'star' }),
      options,
    }),
    template: `<Form :model="value" :rules="{ icon: [{ required: true, message: '需要选择图标', trigger: 'change' }] }">
      <FormItem label="账号图标" prop="icon"><IconPicker v-model="value.icon" :options="options" clearable /></FormItem>
    </Form>`,
  }, {
    attachTo: document.body,
    global: {
      stubs: { teleport: true },
    },
  })
  await flushPromises()
  const trigger = host.get('[aria-haspopup=dialog]')
  expect(host.get('label').attributes('for')).toBe(trigger.attributes('id'))
  await trigger.trigger('click')
  expect(host.get('.z-icon-picker__option.is-selected').attributes('aria-label')).toBe('星形')
  await host.get('input').setValue('missing')
  await flushPromises()
  expect(trigger.attributes('aria-invalid')).toBeUndefined()
  expect(host.find('.z-icon-picker__empty[role=status]').exists()).toBe(true)
  await host.get('input').trigger('keydown', { key: 'Escape' })
  await host.get('button[aria-label="Clear icon"]').trigger('click')
  await flushPromises()
  expect(trigger.attributes('aria-invalid')).toBe('true')
  expect(host.find('.z-icon-picker.is-invalid .z-icon-picker__trigger').element).toBe(trigger.element)
  expect(host.text()).toContain('需要选择图标')
  expect(trigger.attributes('aria-describedby')).toBeTruthy()
})
