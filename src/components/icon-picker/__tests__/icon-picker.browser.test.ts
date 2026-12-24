import { Circle } from '@lucide/vue'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineAsyncComponent, h, shallowRef } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import ConfigProvider from '../../config-provider/ConfigProvider.vue'
import Dialog from '../../dialog/Dialog.vue'
import Input from '../../input/Input.vue'
import IconPicker from '../IconPicker.vue'
import '../../../styles/index.css'

const options = Array.from({ length: 65 }, (_, index) => ({
  value: String(index),
  label: `图标 ${index}`,
  icon: Circle,
  disabled: index === 1,
}))
beforeEach(() => applyTheme(document.documentElement, createTheme()))
afterEach(() => page.viewport(430, 768))

it.each([600, 240])('在高度 %i 的视口中面板等宽，滚动表单或选项不越界', async (height) => {
  await page.viewport(800, height)
  const width = shallowRef(320)
  const host = mount({
    setup: () => () => h('section', { style: 'height: 240px; overflow: auto; margin: 32px;' }, [
      h('div', { style: 'height: 1000px; padding-top: 120px;' }, [
        h(IconPicker, {
          options,
          'aria-label': '图标',
          'style': { width: `${width.value}px` },
        }),
      ]),
    ]),
  }, { attachTo: document.body })
  await page.getByRole('button', { name: '图标', exact: true }).click()
  const panel = page.getByRole('dialog', { name: '图标', exact: true })
  const grid = page.getByRole('grid')
  const firstRow = grid.getByRole('row').first()
  await expect.poll(() => panel.element().getBoundingClientRect().width).toBeCloseTo(320, 0)
  await expect.poll(() => firstRow.getByRole('button').all().length).toBe(6)
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
  const focused = page.getByRole('button', { name: '图标 12', exact: true })
  await expect.element(focused).toHaveFocus()
  width.value = 480
  const trigger = page.getByRole('button', { name: '图标', exact: true })
  await expect.poll(() => trigger.element().getBoundingClientRect().width).toBeGreaterThan(320)
  await expect.poll(() => panel.element().getBoundingClientRect().width - trigger.element().getBoundingClientRect().width).toBeCloseTo(0, 0)
  await expect.poll(() => firstRow.getByRole('button').all().length).toBe(9)
  await expect.element(grid).toHaveAttribute('aria-colcount', '9')
  await expect.element(focused).toHaveFocus()
  host.element.scrollTop = 210
  await expect.poll(() => panel.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(8)
  await userEvent.keyboard('{ArrowDown}{Control>}{End}{/Control}')
  await expect.element(page.getByRole('button', { name: '图标 64', exact: true })).toHaveFocus()
  await expect.poll(() => panel.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(8)
  expect(panel.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight - 8)
  expect(page.getByRole('button', { name: '图标 64', exact: true }).element().getBoundingClientRect().bottom).toBeLessThanOrEqual(panel.element().getBoundingClientRect().bottom)
})

it('异步图标到达前后行高一致，选项名称只显示一次', async () => {
  const glyph = () => h('svg', { title: '内置名称' }, [
    h('title', '内置名称'),
    h('circle', { r: 6 }),
  ])
  let loadIcon!: () => void
  const icon = defineAsyncComponent(() => new Promise<typeof glyph>((resolve) => {
    loadIcon = () => resolve(glyph)
  }))
  mount(IconPicker, {
    attachTo: document.body,
    props: {
      options: [
        { value: 'sample', label: '示例', icon },
      ],
    },
  })
  await page.getByRole('button').click()
  const row = page.getByRole('row').element()
  const height = row.getBoundingClientRect().height
  loadIcon()
  await flushPromises()
  const option = page.getByRole('button', { name: '示例' })
  expect(option.element().querySelector('circle')).toBeTruthy()
  expect(row.getBoundingClientRect().height).toBe(height)
  expect(option.element().querySelector('title, [title]')).toBeNull()
  await option.hover()
  await expect.element(page.getByRole('tooltip', { name: '示例' })).toBeVisible()
})

it('网格按视觉位置跳过禁用项，跨页导航后选中并归还焦点', async () => {
  const field = mount(IconPicker, {
    attachTo: document.body,
    props: { options },
    attrs: { 'aria-label': '选择图标', 'style': 'width: 384px' },
  })
  const trigger = page.getByRole('button', { name: '选择图标', exact: true })
  await trigger.click()
  await expect.element(page.getByRole('textbox', { name: 'Search icons' })).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('button', { name: '图标 0', exact: true })).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(page.getByRole('button', { name: '图标 2', exact: true })).toHaveFocus()
  await expect.element(page.getByRole('tooltip', { name: '图标 2', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '图标 2', exact: true }).wheel({
    delta: { y: 160 },
  })
  await expect.element(page.getByRole('tooltip', { name: '图标 2', exact: true })).not.toBeInTheDocument()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('button', { name: '图标 9', exact: true })).toHaveFocus()
  for (let index = 0; index < 7; index++)
    await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('button', { name: '图标 58', exact: true })).toHaveFocus()
  await userEvent.keyboard('{Control>}{End}{/Control}')
  await expect.element(page.getByRole('button', { name: '图标 64', exact: true })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(field.emitted('change')).toEqual([
    ['64'],
  ])
  await expect.element(trigger).toHaveFocus()
  await expect.element(page.getByRole('grid')).not.toBeInTheDocument()
})

it('嵌套弹窗内 Escape 只关闭选择器，Tab 和 Shift+Tab 按字段顺序退出', async () => {
  mount({
    setup: () => () => h(Dialog, { modelValue: true, title: '编辑' }, {
      default: () => [
        h(Input, { 'aria-label': '前一项' }),
        h(IconPicker, { options, 'aria-label': '图标' }),
        h(Input, { 'aria-label': '后一项' }),
      ],
    }),
  }, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
  const trigger = page.getByRole('button', { name: '图标', exact: true })
  await trigger.click()
  await expect.element(page.getByRole('textbox', { name: 'Search icons' })).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog', { name: '编辑', exact: true })).toBeVisible()
  await expect.element(trigger).toHaveFocus()
  await trigger.click()
  await expect.element(page.getByRole('textbox', { name: 'Search icons' })).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByRole('textbox', { name: '后一项' })).toHaveFocus()
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.click()
  await expect.element(page.getByRole('textbox', { name: 'Search icons' })).toHaveFocus()
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.element(page.getByRole('textbox', { name: '前一项' })).toHaveFocus()
})

it.each(['light', 'dark'] as const)('%s 下继承三种字段尺寸，并与输入框保持相同表面和高度', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  for (const size of ['small', 'default', 'large'] as const) {
    const host = mount({
      setup: () => () => h(ConfigProvider, { size }, {
        default: () => [
          h(Input, { 'aria-label': '文字' }),
          h(IconPicker, { options, 'aria-label': '图标' }),
        ],
      }),
    }, { attachTo: document.body })
    const input = page.getByRole('textbox', { name: '文字' }).element().parentElement!
    const picker = page.getByRole('button', { name: '图标', exact: true }).element().parentElement!
    expect(picker.getBoundingClientRect().height).toBeCloseTo(input.getBoundingClientRect().height, 0)
    expect(getComputedStyle(picker).backgroundColor).toBe(getComputedStyle(input).backgroundColor)
    host.unmount()
  }
})
