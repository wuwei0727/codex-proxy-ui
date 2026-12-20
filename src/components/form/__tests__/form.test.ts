import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, reactive } from 'vue'
import Input from '../../input/Input.vue'
import FormItem from '../components/FormItem.vue'
import Form from '../Form.vue'

it('validates nested fields, links the visible error and restores initial model values', async () => {
  const model = reactive({
    profile: { name: '' },
  })
  const form = mount(Form, {
    props: {
      model,
      size: 'small',
      rules: {
        'profile.name': { required: true, message: 'Name required' },
      },
    },
    slots: {
      default: () => h(FormItem, { label: 'Name', prop: 'profile.name', description: 'Public name' }, {
        default: () => h(Input, {
          'modelValue': model.profile.name,
          'onUpdate:modelValue': value => model.profile.name = value,
        }),
      }),
    },
  })
  await expect(form.vm.validate()).rejects.toHaveProperty('profile.name')
  const item = form.get('.z-form-item.z-form-item--small.is-required')
  expect(item.classes()).toContain('is-error')
  expect(item.get('.z-form-item__error').text()).toBe('Name required')
  const field = item.get('.z-form-item__content .z-input.z-input--small')
  expect(field.classes()).toContain('is-invalid')
  const input = form.get('input')
  expect(input.attributes('aria-invalid')).toBe('true')
  expect(form.text()).toContain('Name required')
  expect(form.get('label').attributes('for')).toBe(input.attributes('id'))
  model.profile.name = 'Jane'
  await expect(form.vm.validateField('profile.name')).resolves.toBe(true)
  await flushPromises()
  expect(item.classes()).toContain('is-success')
  expect(item.classes()).not.toContain('is-error')
  expect(field.classes()).not.toContain('is-invalid')
  expect(input.attributes('aria-invalid')).toBeUndefined()
  form.vm.resetFields()
  expect(model.profile.name).toBe('')
  expect(form.vm.getField('profile.name')).toBeDefined()
})

it('resets to explicitly supplied initial values and unregisters removed fields', async () => {
  const model = reactive({ name: 'initial' })
  const field = reactive({ mounted: true })
  const form = mount(Form, {
    props: { model },
    slots: {
      default: () => field.mounted
        ? h(FormItem, { prop: 'name', label: 'Name' })
        : null,
    },
  })
  form.vm.setInitialValues({ name: 'saved' })
  model.name = 'draft'
  form.vm.resetFields('name')
  expect(model.name).toBe('saved')
  field.mounted = false
  await form.vm.$nextTick()
  expect(form.vm.fields).toHaveLength(0)
})

it('discards a stale asynchronous error after a more recent validation succeeds', async () => {
  const model = reactive({ name: 'old' })
  let rejectOld!: (error: Error) => void
  const pending = new Promise<void>((_, reject) => {
    rejectOld = reject
  })
  const form = mount(Form, {
    props: {
      model,
      rules: {
        name: {
          asyncValidator: async (_rule, value) => {
            if (value === 'old')
              await pending
          },
        },
      },
    },
    slots: {
      default: () => h(FormItem, { prop: 'name', label: 'Name' }, {
        default: () => h(Input, { modelValue: model.name, validateEvent: false }),
      }),
    },
  })
  const item = form.getComponent(FormItem)
  const first = item.vm.validate()
  model.name = 'available'
  await expect(item.vm.validate()).resolves.toBe(true)
  rejectOld(new Error('Unavailable'))
  await expect(first).resolves.toBe(false)
  expect(form.get('input').attributes('aria-invalid')).toBeUndefined()
  expect(form.text()).not.toContain('Unavailable')
})

it('validates blur rules on leaving the field and clears the displayed error', async () => {
  const model = reactive({ name: '' })
  const form = mount(Form, {
    props: {
      model,
      rules: {
        name: { required: true, trigger: 'blur', message: 'Name required' },
      },
    },
    slots: {
      default: () => h(FormItem, { prop: 'name', label: 'Name' }, {
        default: () => h(Input, {
          'modelValue': model.name,
          'onUpdate:modelValue': value => model.name = value,
        }),
      }),
    },
  })
  const input = form.get('input')
  await input.setValue('draft')
  await input.setValue('')
  await flushPromises()
  expect(input.attributes('aria-invalid')).toBeUndefined()
  await input.trigger('blur')
  await flushPromises()
  expect(input.attributes('aria-invalid')).toBe('true')
  expect(form.text()).toContain('Name required')
  form.vm.clearValidate('name')
  await form.vm.$nextTick()
  expect(input.attributes('aria-invalid')).toBeUndefined()
  expect(form.text()).not.toContain('Name required')
})

it('表单统一标签后缀和星号位置，隐藏星号仍保留必填语义', async () => {
  const form = mount(Form, {
    props: { labelSuffix: '：', requireAsteriskPosition: 'left' },
    slots: {
      default: () => h(FormItem, { label: '名称', required: true }, {
        default: () => h(Input),
      }),
    },
  })
  await form.vm.$nextTick()
  expect(form.get('label').text()).toContain('名称：')
  expect(form.get('label [aria-hidden]').classes()).toContain('order-first')
  await form.setProps({ hideRequiredAsterisk: true })
  expect(form.get('label').text()).not.toContain('*')
  expect(form.get('input').attributes('aria-required')).toBe('true')
})
