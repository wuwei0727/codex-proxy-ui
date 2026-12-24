import type { ConfigProviderProps } from '../types'
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, shallowRef } from 'vue'
import en from '../../../locale/lang/en'
import zhHans from '../../../locale/lang/zh-Hans'
import Button from '../../button/Button.vue'
import ButtonGroup from '../../button/components/ButtonGroup.vue'
import Card from '../../card/Card.vue'
import Empty from '../../empty/Empty.vue'
import InputNumber from '../../input-number/InputNumber.vue'
import Link from '../../link/Link.vue'
import Popover from '../../popover/Popover.vue'
import ConfigProvider from '../ConfigProvider.vue'

it('propagates reactive locale and size through nested providers, respecting field overrides', async () => {
  const provider = mount(ConfigProvider, {
    props: { locale: zhHans, size: 'large' },
    slots: {
      default: () => h(ConfigProvider, {}, {
        default: () => [
          h(Empty),
          h(InputNumber, { modelValue: 0 }),
          h(InputNumber, { modelValue: 0, size: 'small' }),
        ],
      }),
    },
  })
  expect(provider.text()).toContain(zhHans.common.empty)
  expect(provider.findAllComponents(InputNumber).map(input => input.attributes('data-size'))).toEqual(['large', 'small'])
  await provider.setProps({ size: 'default', locale: en })
  expect(provider.text()).toContain(en.common.empty)
  expect(provider.findComponent(InputNumber).attributes('data-size')).toBe('default')
})

it('按钮优先使用自身和按钮组的类型，显式 false 关闭继承的外观', async () => {
  const provider = mount(ConfigProvider, {
    props: {
      button: {
        type: 'primary',
        round: true,
        plain: true,
        dashed: true,
        autoInsertSpace: true,
      },
    },
    slots: {
      default: () => h(ConfigProvider, { size: 'small' }, () => [
        h(Button, {}, () => '保存'),
        h(ButtonGroup, { type: 'success' }, () => [
          h(Button, {
            round: false,
            plain: false,
            dashed: false,
            autoInsertSpace: false,
          }, () => '完成'),
          h(Button, { type: 'danger', text: false }, () => '删除'),
        ]),
      ]),
    },
  })
  const [inherited, grouped, local] = provider.findAllComponents(Button)
  expect(inherited!.vm.type).toBe('primary')
  expect(inherited!.vm.shouldAddSpace).toBe(true)
  expect(inherited!.classes()).toEqual(expect.arrayContaining(['is-round', 'is-dashed', 'z-button--plain']))
  expect(grouped!.vm.type).toBe('success')
  expect(grouped!.vm.shouldAddSpace).toBe(false)
  expect(grouped!.classes()).toContain('z-button--solid')
  expect(grouped!.classes()).not.toContain('is-round')
  expect(grouped!.classes()).not.toContain('is-dashed')
  expect(local!.vm.type).toBe('danger')
  await provider.setProps({
    button: { type: 'warning', text: true },
  })
  expect(inherited!.vm.type).toBe('warning')
  expect(inherited!.classes()).toContain('z-button--text')
  expect(local!.classes()).toContain('z-button--solid')
})

it('内层替换指定组件配置，其他组件继续继承，局部属性优先', async () => {
  const provider = mount(ConfigProvider, {
    props: {
      button: { type: 'primary', round: true },
      card: { shadow: 'hover' },
      link: { type: 'success', underline: 'always' },
    },
    slots: {
      default: () => [
        h(ConfigProvider, {
          button: { type: 'danger' },
        }, () => [
          h(Button),
          h(Card),
          h(Link),
          h(Card, { shadow: 'never' }),
          h(Link, { type: 'default', underline: false }),
        ]),
        h(Button),
      ],
    },
  })
  const [inner, outer] = provider.findAllComponents(Button)
  expect(inner!.vm.type).toBe('danger')
  expect(inner!.classes()).not.toContain('is-round')
  expect(outer!.vm.type).toBe('primary')
  expect(outer!.classes()).toContain('is-round')
  const [card, localCard] = provider.findAllComponents(Card)
  const [link, localLink] = provider.findAllComponents(Link)
  expect(card!.classes()).toContain('hover:shadow-z-card')
  expect(localCard!.classes()).toContain('shadow-none')
  expect(link!.classes()).toEqual(expect.arrayContaining(['text-z-success-text', 'underline']))
  expect(localLink!.classes()).toEqual(expect.arrayContaining(['text-z-text-secondary', 'no-underline']))
  await provider.setProps({ card: undefined, link: undefined })
  expect(card!.classes()).toContain('shadow-z-card')
  expect(link!.classes()).toContain('hover:underline')
})

it('默认插槽读取当前作用域配置，表格的提示选项保留未覆盖的字段', () => {
  const provider = mount(ConfigProvider, {
    props: {
      size: 'small',
      table: {
        showOverflowTooltip: true,
        tooltipOptions: { showAfter: 500, hideAfter: 300 },
      },
    },
    slots: {
      default: () => h(ConfigProvider, {
        table: {
          tooltipOptions: { showAfter: 0 },
        },
      }, {
        default: ({ config }: { config: ConfigProviderProps }) => h('output', JSON.stringify(config)),
      }),
    },
  })
  expect(JSON.parse(provider.get('output').text())).toMatchObject({
    size: 'small',
    table: {
      showOverflowTooltip: true,
      tooltipOptions: { showAfter: 0, hideAfter: 300 },
    },
  })
})

it('挂载到指定容器的浮层按打开顺序递增，嵌套配置和组件层级可覆盖', async () => {
  const appendTo = document.createElement('div')
  const open = shallowRef(true)
  const base = shallowRef<number>()
  const panel = (label: string, zIndex?: number) => h(Popover, {
    appendTo,
    role: 'dialog',
    modelValue: label !== 'first' || open.value,
    zIndex,
  }, () => label)
  const provider = mount(ConfigProvider, {
    props: { zIndex: 4000 },
    slots: {
      default: () => h(ConfigProvider, { zIndex: base.value }, () => [
        panel('first'),
        panel('second'),
        panel('fixed', 0),
      ]),
    },
  })
  function level(label: string) {
    const panel = [
      ...appendTo.querySelectorAll<HTMLElement>('[role="dialog"]'),
    ].find(el => el.textContent === label)
    return Number.parseInt(panel!.style.zIndex, 10)
  }
  expect(level('first')).toBeGreaterThan(4000)
  expect(level('second')).toBeGreaterThan(level('first'))
  expect(level('fixed')).toBe(0)
  open.value = false
  await nextTick()
  open.value = true
  await nextTick()
  expect(level('first')).toBeGreaterThan(level('second'))
  base.value = 8000
  await nextTick()
  expect(level('first')).toBeGreaterThan(8000)
  expect(level('fixed')).toBe(0)
  base.value = 0
  await nextTick()
  const order = level('first')
  base.value = undefined
  await provider.setProps({ zIndex: undefined })
  expect(level('first')).toBe(2000 + order)
})
