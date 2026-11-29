import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import en from '../../../locale/lang/en'
import zhHans from '../../../locale/lang/zh-Hans'
import Empty from '../../empty/Empty.vue'
import InputNumber from '../../input-number/InputNumber.vue'
import ConfigProvider from '../ConfigProvider.vue'

it('propagates reactive locale and size through nested providers, respecting field overrides', async () => {
  const provider = mount(ConfigProvider, {
    props: { locale: zhHans, size: 'large' },
    slots: { default: () => h(ConfigProvider, {}, {
      default: () => [h(Empty), h(InputNumber, { modelValue: 0 }), h(InputNumber, { modelValue: 0, size: 'small' })],
    }) },
  })
  expect(provider.text()).toContain(zhHans.common.empty)
  expect(provider.findAllComponents(InputNumber).map(input => input.attributes('data-size'))).toEqual(['large', 'small'])
  await provider.setProps({ size: 'default', locale: en })
  expect(provider.text()).toContain(en.common.empty)
  expect(provider.findComponent(InputNumber).attributes('data-size')).toBe('default')
})
