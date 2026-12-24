import { mount } from '@vue/test-utils'
import { beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Dialog from '../../dialog/Dialog.vue'
import Autocomplete from '../Autocomplete.vue'
import '../../../styles/index.css'

beforeEach(() => applyTheme(document.documentElement, createTheme()))

it('建议面板默认与 Select 一样不显示箭头，支持显式开启', async () => {
  const field = mount(Autocomplete, {
    attachTo: document.body,
    props: {
      debounce: 0,
      fetchSuggestions: [
        { value: '南京' },
      ],
    },
  })
  await page.getByRole('combobox').click()
  await expect.element(page.getByRole('listbox')).toBeVisible()
  const panel = document.querySelector('.z-autocomplete__popper')!
  expect(panel.querySelector('.z-popover__arrow')).toBeNull()
  await field.setProps({ showArrow: true })
  expect(panel.querySelector('.z-popover__arrow')).not.toBeNull()
})

it('保持输入焦点，循环定位并提交原始对象，支持清空和自定义字段', async () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ name: `区域 ${i}`, id: i }))
  const field = mount(Autocomplete, {
    attachTo: document.body,
    props: {
      fetchSuggestions: items,
      valueKey: 'name',
      clearable: true,
      debounce: 0,
      fitInputWidth: true,
    },
    attrs: { 'aria-label': '区域', 'style': 'width: 220px' },
    slots: { header: '选择区域', footer: '使用方向键', default: '<template #default="{ item }">{{ item.name }}</template>' },
  })
  const input = page.getByRole('combobox', { name: '区域' })
  await input.click()
  const list = page.getByRole('listbox')
  await expect.element(list).toBeVisible()
  await expect.element(page.getByText('选择区域')).toBeVisible()
  expect(list.element().clientWidth).toBe(220)
  await userEvent.keyboard('{Home}{PageDown}')
  await expect.element(page.getByRole('option', { name: '区域 10', exact: true })).toHaveAttribute('aria-selected', 'true')
  await userEvent.keyboard('{End}{PageUp}')
  await expect.element(page.getByRole('option', { name: '区域 9', exact: true })).toHaveAttribute('aria-selected', 'true')
  await userEvent.keyboard('{Home}{ArrowUp}')
  const last = page.getByRole('option', { name: '区域 19' })
  await expect.element(input).toHaveAttribute('aria-activedescendant', last.element().id)
  await expect.element(last).toHaveAttribute('aria-selected', 'true')
  expect(list.element().parentElement!.parentElement!.scrollTop).toBeGreaterThan(0)
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.element(input).toHaveValue('区域 0')
  await expect.element(input).toHaveFocus()
  expect(field.emitted('select')).toEqual([
    [items[0]],
  ])
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
  await field.get('button').trigger('click')
  await expect.element(input).toHaveValue('')
  expect(field.emitted('clear')).toHaveLength(1)
  expect(field.emitted('input')).toEqual([
    ['区域 0'],
    [''],
  ])
})

it('中文组词不请求或选中建议，非循环模式停在末项，点击选项不丢失焦点', async () => {
  const search = vi.fn(() => [
    { value: '上海' },
    { value: '上饶' },
  ])
  const field = mount(Autocomplete, {
    attachTo: document.body,
    props: {
      fetchSuggestions: search,
      triggerOnFocus: false,
      loopNavigation: false,
      debounce: 0,
      teleported: false,
    },
  })
  const input = field.get('input')
  input.element.focus()
  await input.trigger('compositionstart')
  await input.setValue('shang')
  expect(search).not.toHaveBeenCalled()
  input.element.value = '上'
  await input.trigger('compositionend')
  await expect.element(page.getByRole('listbox')).toBeVisible()
  expect(search).toHaveBeenCalledWith('上', expect.any(Function))
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
  await input.trigger('keydown', { key: 'Enter', isComposing: true })
  await input.trigger('keydown', { key: 'Enter', keyCode: 229 })
  expect(field.emitted('select')).toBeUndefined()
  expect(field.get('[aria-selected=true]').text()).toBe('上饶')
  await page.getByRole('option', { name: '上海' }).click()
  expect(field.emitted('select')).toEqual([
    [
      { value: '上海' },
    ],
  ])
  expect(document.activeElement).toBe(input.element)
})

it('异步建议乱序到达时只保留最新查询，关闭后丢弃回调', async () => {
  const callbacks = new Map<string, (items: { value: string }[]) => void>()
  const field = mount(Autocomplete, {
    attachTo: document.body,
    props: {
      debounce: 0,
      highlightFirstItem: true,
      fetchSuggestions(query: string, done: (items: { value: string }[]) => void) {
        callbacks.set(query, done)
      },
    },
    slots: { loading: '正在查找' },
  })
  const input = page.getByRole('combobox')
  await input.fill('东')
  await expect.element(page.getByText('正在查找')).toBeVisible()
  await input.fill('南')
  await expect.poll(() => callbacks.has('南')).toBe(true)
  callbacks.get('南')!([
    { value: '华南' },
  ])
  callbacks.get('东')!([
    { value: '华东' },
  ])
  await expect.element(page.getByRole('option')).toHaveTextContent('华南')
  await userEvent.keyboard('{Enter}')
  expect(field.emitted('select')).toEqual([
    [
      { value: '华南' },
    ],
  ])
  await input.fill('北')
  await expect.poll(() => callbacks.has('北')).toBe(true)
  await userEvent.keyboard('{Escape}')
  callbacks.get('北')!([
    { value: '华北' },
  ])
  await nextTick()
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
})

it('异步加载期间关闭外层弹窗后，迟到的建议不会重新打开面板', async () => {
  const open = ref(true)
  let resolve!: (items: { value: string }[]) => void
  const result = new Promise<{ value: string }[]>((done) => {
    resolve = done
  })
  const fetch = vi.fn(() => result)
  mount(defineComponent({
    setup: () => () => h(Dialog, { modelValue: open.value, title: '搜索' }, {
      default: () => h(Autocomplete, { fetchSuggestions: fetch, debounce: 0, hideLoading: true }),
    }),
  }), { attachTo: document.body })
  const input = page.getByRole('combobox')
  await input.click()
  await expect.poll(() => fetch.mock.calls.length).toBe(1)
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
  open.value = false
  await nextTick()
  resolve([
    { value: '过期选项' },
  ])
  await result
  open.value = true
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
  expect(document.querySelector('[role=option]')).toBeNull()
})

it('只读和禁用时不请求，允许自由输入时回车仅提交一次且不会提交外层表单', async () => {
  const fetch = vi.fn(async () => [])
  const submit = vi.fn()
  const selected = vi.fn()
  const readonly = ref(true)
  const disabled = ref(false)
  mount(defineComponent({
    setup: () => () => h('form', {
      onSubmit: (e: SubmitEvent) => {
        e.preventDefault()
        submit()
      },
    }, [
      h(Autocomplete, {
        fetchSuggestions: fetch,
        selectWhenUnmatched: true,
        onSelect: selected,
        readonly: readonly.value,
        disabled: disabled.value,
        debounce: 0,
      }),
    ]),
  }), { attachTo: document.body })
  const input = page.getByRole('combobox')
  await input.click()
  expect(fetch).not.toHaveBeenCalled()
  disabled.value = true
  await expect.element(input).toBeDisabled()
  readonly.value = disabled.value = false
  await input.fill('自定义值')
  await expect.poll(() => fetch.mock.calls.length).toBeGreaterThan(0)
  await userEvent.keyboard('{Enter}')
  expect(selected).toHaveBeenCalledExactlyOnceWith({ value: '自定义值' })
  expect(submit).not.toHaveBeenCalled()
})

it('请求失败结束加载并上报给 Vue，下次输入可恢复，防抖期间不会提交上一批建议', async () => {
  const error = new Error('查询失败')
  const report = vi.fn()
  const field = mount(Autocomplete, {
    attachTo: document.body,
    props: {
      debounce: 30,
      triggerOnFocus: false,
      highlightFirstItem: true,
      async fetchSuggestions(query: string) {
        if (query === '失败')
          throw error
        return [
          { value: query },
        ]
      },
    },
    global: {
      config: { errorHandler: report },
    },
  })
  const input = page.getByRole('combobox')
  await input.fill('失败')
  await expect.poll(() => report.mock.calls[0]?.[0]).toBe(error)
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
  await input.fill('旧')
  await expect.element(page.getByRole('option')).toHaveTextContent('旧')
  await field.get('input').setValue('新')
  await field.get('input').trigger('keydown', { key: 'Enter' })
  expect(field.emitted('select')).toBeUndefined()
  await expect.element(page.getByRole('option')).toHaveTextContent('新')
  await userEvent.keyboard('{Enter}')
  expect(field.emitted('select')).toEqual([
    [
      { value: '新' },
    ],
  ])
})
