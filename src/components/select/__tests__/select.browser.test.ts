import type { ThemeColorId, ThemeScheme } from '../../../theme'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { applyTheme, createTheme, resolveThemeProfile, themeColorPresets, themePresets } from '../../../theme'
import { compositeOnBackground, contrastRatio } from '../../../theme/core/color'
import Select from '../Select.vue'
import '../../../styles/index.css'

const options = [
  { value: 'work', label: '工作账号', description: 'work@example.test' },
  { value: 'personal', label: '个人账号', description: 'personal@example.test' },
]
let container: HTMLElement
beforeEach(() => {
  applyTheme(document.documentElement, createTheme())
  container = document.createElement('section')
  container.style.backgroundColor = 'var(--z-color-bg-container)'
  document.body.append(container)
})
afterEach(() => container.remove())

it('可搜索单选从字段起始位置显示强调标签，邮箱保留在菜单里', async () => {
  const field = mount(Select, {
    attachTo: container,
    props: {
      filterable: true,
      options,
      modelValue: undefined,
      placeholder: '搜索账号',
    },
    attrs: { style: 'width: 320px' },
  })
  const input = field.get('input').element
  const hintWeight = getComputedStyle(input, '::placeholder').fontWeight
  await field.setProps({ modelValue: 'work' })
  expect(input.placeholder).toBe('工作账号')
  expect(field.text()).not.toContain('work@example.test')
  const labelWeight = getComputedStyle(input, '::placeholder').fontWeight
  expect(labelWeight).toBe(getComputedStyle(input).fontWeight)
  expect(Number(labelWeight)).toBeGreaterThan(Number(hintWeight))
  expect(['start', 'left']).toContain(getComputedStyle(input).textAlign)
  expect(input.getBoundingClientRect().width).toBeGreaterThan(field.element.clientWidth * 0.7)
})

it('远程等待时显示一行居中提示，结果到达后原位显示选项', async () => {
  const field = mount(Select, {
    attachTo: container,
    props: {
      filterable: true,
      remote: true,
      options,
      modelValue: undefined,
      loading: true,
      loadingText: '正在查找账号',
    },
  })
  await page.getByRole('combobox').click()
  const list = page.getByRole('listbox')
  await expect.element(list).toHaveAttribute('aria-busy', 'true')
  expect(field.element.contains(list.element())).toBe(false)
  expect(list.element().closest('.z-select__dropdown[data-z-overlay]')).not.toBeNull()
  expect(field.classes()).toContain('is-loading')
  const status = list.getByRole('status')
  await expect.element(status).toHaveTextContent('正在查找账号')
  expect(getComputedStyle(status.element()).textAlign).toBe('center')
  const loadingHeight = list.element().getBoundingClientRect().height
  expect(list.element().querySelector('svg')).toBeNull()
  await field.setProps({ loading: false })
  const option = page.getByRole('option').first()
  await expect.element(option).toBeVisible()
  expect(field.classes()).not.toContain('is-loading')
  expect(option.element().matches('.z-select__option')).toBe(true)
  expect(loadingHeight).toBeLessThan(option.element().getBoundingClientRect().height * 1.5)
  await expect.element(list).not.toHaveAttribute('aria-busy')
})

const schemes: ThemeScheme[] = ['light', 'dark']
const presets = themePresets.map(item => item.id)
const colors: ThemeColorId[] = [
  ...themeColorPresets.map(preset => preset.id),
  'custom',
]
it.each(colors.flatMap(color => schemes.flatMap(scheme => presets.map(preset => ({ color, scheme, preset })))))(
  '$color / $scheme / $preset 的多选标签在普通与嵌套表单中底色可辨、文字清晰',
  ({ color, scheme, preset }) => {
    const theme = createTheme({
      colorId: color,
      scheme,
      ...(color === 'custom'
        ? { primaryColor: '#996633' }
        : resolveThemeProfile(color)),
      preset,
    })
    applyTheme(document.documentElement, theme)
    const field = mount(Select<true>, {
      attachTo: container,
      props: {
        multiple: true,
        options,
        modelValue: ['work', 'personal'],
      },
      attrs: { style: 'width: 320px' },
    })
    const remove = page.getByRole('button', { name: 'Remove 工作账号' })
    const tag = remove.element().parentElement!
    const control = page.getByRole('combobox').element().parentElement!
    const cardBg = getComputedStyle(container).backgroundColor
    for (const background of ['transparent', 'var(--z-color-fill-quaternary)']) {
      field.element.style.backgroundColor = background
      const panelBg = compositeOnBackground(getComputedStyle(field.element).backgroundColor, cardBg)
      const controlBg = compositeOnBackground(getComputedStyle(control).backgroundColor, panelBg)
      const tagBg = compositeOnBackground(getComputedStyle(tag).backgroundColor, controlBg)
      const surfaceContrast = contrastRatio(tagBg, controlBg)
      expect(surfaceContrast).toBeGreaterThanOrEqual(1.1)
      expect(surfaceContrast).toBeLessThanOrEqual(1.25)
      const labelColor = compositeOnBackground(getComputedStyle(tag).color, tagBg)
      expect(contrastRatio(labelColor, tagBg)).toBeGreaterThanOrEqual(4.5)
    }
  },
)

it('折叠的选项可以单独移除，操作不会打开主菜单', async () => {
  const field = mount(Select<true>, {
    attachTo: container,
    props: {
      multiple: true,
      collapseTags: true,
      collapseTagsTooltip: true,
      maxCollapseTags: 1,
      options,
      modelValue: ['work', 'personal'],
    },
    attrs: { style: 'width: 340px' },
  })
  await page.getByRole('button', { name: 'Show 1 more selected option' }).click()
  const overflow = page.getByRole('dialog', { name: 'More selected options' })
  expect(field.get('.z-tag-overflow.is-open .z-tag-overflow__trigger').attributes('aria-expanded')).toBe('true')
  expect(overflow.element().matches('.z-tag-overflow__panel')).toBe(true)
  expect(overflow.element().querySelector('.z-tag-overflow__tag')?.textContent).toContain('个人账号')
  await overflow.getByRole('button', { name: 'Remove 个人账号' }).click()
  expect(field.emitted('removeTag')).toEqual([
    ['personal'],
  ])
  expect(field.emitted('change')).toEqual([
    [
      ['work'],
    ],
  ])
  await expect.element(page.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
})

it('长列表滚动到底部时上报实际滚动位置和方向', async () => {
  const field = mount(Select, {
    attachTo: container,
    props: {
      options: Array.from({ length: 80 }, (_, value) => ({
        value,
        label: String(value),
      })),
      modelValue: undefined,
    },
  })
  await page.getByRole('combobox').click()
  const list = page.getByRole('listbox').element()
  const viewport = list.closest<HTMLElement>('[tabindex="0"]')!
  expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
  viewport.scrollTop = viewport.scrollHeight
  await expect.poll(() => field.emitted('endReached')).toContainEqual(['bottom'])
  expect(field.emitted('popupScroll')?.at(-1)).toEqual([
    { scrollLeft: 0, scrollTop: viewport.scrollTop },
  ])
})

it('键盘跨过整组禁用项时仅滚动下拉列表，使当前选项完整可见', async () => {
  const field = mount(Select, {
    attachTo: container,
    props: {
      modelValue: 'work',
      options: [
        {
          label: '常用',
          options: [options[0]!],
        },
        {
          label: '归档',
          disabled: true,
          options: Array.from({ length: 30 }, (_, index) => ({
            value: String(index),
            label: String(index),
          })),
        },
        {
          label: '其他',
          options: [options[1]!],
        },
      ],
    },
    attrs: { style: 'width: 320px' },
  })
  const trigger = field.get('[role=combobox]')
  const pageTop = window.scrollY
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  const list = page.getByRole('listbox').element()
  const viewport = list.closest<HTMLElement>('[tabindex="0"]')!
  const target = page.getByRole('option', { name: /个人账号/ }).element()
  await trigger.trigger('keydown', { key: 'ArrowDown' })
  expect(trigger.attributes('aria-activedescendant')).toBe(target.id)
  await expect.poll(() => viewport.scrollTop).toBeGreaterThan(0)
  const bounds = viewport.getBoundingClientRect()
  expect(target.getBoundingClientRect().bottom).toBeLessThanOrEqual(bounds.bottom + 1)
  expect(target.getBoundingClientRect().top).toBeGreaterThanOrEqual(bounds.top - 1)
  expect(window.scrollY).toBe(pageTop)
})

it.each(['top', 'bottom'] as const)('选择菜单在 %s 显示时从输入框向外滑入', async (side) => {
  const field = mount(Select, {
    attachTo: container,
    props: { options, modelValue: undefined },
    attrs: { style: `position: fixed; width: 220px; left: 50px; ${side === 'bottom'
      ? 'top'
      : 'bottom'}: 20px` },
    global: {
      stubs: { transition: false },
    },
  })
  await field.vm.open()
  await field.vm.$nextTick()
  const panel = page.getByRole('listbox').element().closest('[data-z-placement]')!
  expect(panel.getAttribute('data-z-placement')).toBe(side)
  const row = field.get('[role=combobox]').element.getBoundingClientRect()
  const gap = () => side === 'bottom'
    ? panel.getBoundingClientRect().top - row.bottom
    : row.top - panel.getBoundingClientRect().bottom
  const start = gap()
  await expect.poll(() => getComputedStyle(panel).opacity).toBe('1')
  expect(gap()).toBeGreaterThan(start)
})

it('按 Tab 可以访问空状态操作，Escape 回到触发器', async () => {
  mount(Select, {
    attachTo: container,
    props: { options: [], modelValue: undefined, filterable: true },
    slots: { empty: '<button>重试</button>', footer: '<button>更多</button>' },
  })
  const input = page.getByRole('combobox')
  await input.click()
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByRole('button', { name: '重试' })).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByRole('button', { name: '更多' })).toHaveFocus()
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Escape}')
  await expect.element(input).toHaveFocus()
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
})
