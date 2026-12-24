import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick, shallowRef } from 'vue'
import { ZTabPane, ZTabs } from '..'

it('关联标签和面板，按可用顺序循环切换并移动焦点', async () => {
  const wrapper = mount(ZTabs, {
    attachTo: document.body,
    props: { type: 'card' },
    attrs: { 'aria-label': '插件管理', 'class': 'plugins' },
    slots: {
      default: () => [
        h(ZTabPane, { name: 0, label: '已安装' }, () => '目录'),
        h(ZTabPane, { disabled: true, label: '草稿' }),
        h(ZTabPane, { name: 'extensions' }, {
          label: () => '扩展',
          default: () => '扩展列表',
        }),
      ],
      actions: () => h('button', '刷新'),
    },
  })
  await nextTick()
  const list = wrapper.get('.z-tabs--card.plugins .z-tabs__nav[role=tablist]')
  expect(list.attributes('aria-label')).toBe('插件管理')
  expect(list.text()).toBe('已安装草稿扩展')
  const [first, disabled, last] = list.findAll<HTMLButtonElement>('[role=tab]')
  expect(list.findAll('[tabindex="0"]')).toHaveLength(1)
  expect(disabled!.element.disabled).toBe(true)
  expect(list.get('.z-tabs__item.is-disabled').element).toBe(disabled!.element)
  const panel = wrapper.get('[role=tabpanel]:not([hidden])')
  expect(panel.attributes('aria-labelledby')).toBe(first!.attributes('id'))
  expect(first!.attributes('aria-controls')).toBe(panel.attributes('id'))
  first!.element.focus()
  for (const [key, source, target] of [
    ['ArrowRight', first!, last!],
    ['ArrowRight', last!, first!],
    ['ArrowLeft', first!, last!],
    ['Home', last!, first!],
    ['End', first!, last!],
  ] as const) {
    await source.trigger('keydown', { key })
    expect(document.activeElement).toBe(target.element)
    expect(target.attributes('aria-selected')).toBe('true')
    expect(list.get('.z-tabs__item.is-active').element).toBe(target.element)
    expect(wrapper.get('.z-tab-pane.is-active').attributes('id')).toBe(target.attributes('aria-controls'))
    expect(target.element.tabIndex).toBe(0)
    expect(source.element.tabIndex).toBe(-1)
  }
  expect(wrapper.get('[role=tabpanel]:not([hidden])').text()).toBe('扩展列表')
  await last!.trigger('click')
  await disabled!.trigger('click')
  expect(wrapper.emitted('tabClick')).toHaveLength(6)
  expect(wrapper.emitted('tabClick')?.at(-1)).toEqual([
    expect.objectContaining({ paneName: 'extensions', index: '2' }),
    expect.any(MouseEvent),
  ])
  expect(wrapper.emitted('tabChange')).toEqual([
    ['extensions'],
    [0],
    ['extensions'],
    [0],
    ['extensions'],
  ])
  expect(wrapper.emitted('update:modelValue')).toEqual(wrapper.emitted('tabChange'))
})

it('按需挂载后保留输入，受控更新只转移面板内焦点，不发出切换事件', async () => {
  const wrapper = mount(ZTabs, {
    attachTo: document.body,
    props: { modelValue: '1', tabPosition: 'left' },
    slots: {
      default: () => [
        h(ZTabPane, { label: '草稿', lazy: true }, () => h('input')),
        h(ZTabPane, { label: '预览' }, () => h('button', '编辑')),
      ],
    },
  })
  await nextTick()
  expect(wrapper.get('[role=tablist]').attributes('aria-orientation')).toBe('vertical')
  expect(wrapper.find('input').exists()).toBe(false)
  wrapper.get<HTMLButtonElement>('[role=tabpanel] button').element.focus()
  await wrapper.setProps({ modelValue: '0' })
  expect(document.activeElement).toBe(wrapper.get('[aria-selected=true]').element)
  await wrapper.get('input').setValue('保留草稿')
  await wrapper.setProps({ modelValue: '1' })
  expect(wrapper.get('input').isVisible()).toBe(false)
  await wrapper.setProps({ modelValue: '0' })
  expect(wrapper.get('input').element.value).toBe('保留草稿')
  expect(wrapper.emitted('tabChange')).toBeUndefined()
  expect(wrapper.emitted('update:modelValue')).toBeUndefined()
})

it('调用方按绑定值挂载时只保留当前内容，返回后重新初始化', async () => {
  const active = shallowRef<string | number>('已安装')
  const wrapper = mount({
    setup() {
      return () => h(ZTabs, {
        'modelValue': active.value,
        'onUpdate:modelValue': (name: string | number) => {
          active.value = name
        },
      }, () => ['已安装', '扩展'].map(label => h(ZTabPane, { name: label, label }, () =>
        active.value === label
          ? h('input', { placeholder: label })
          : null)))
    },
  })
  await nextTick()
  await wrapper.get('input').setValue('筛选')
  const [first, second] = wrapper.findAll('[role=tab]')
  await second!.trigger('click')
  expect(wrapper.findAll('input')).toHaveLength(1)
  expect(wrapper.get('input').attributes('placeholder')).toBe('扩展')
  await first!.trigger('click')
  expect(wrapper.get('input').element.value).toBe('')
})

it('切换被阻止或新的请求先通过时忽略旧请求', async () => {
  let resolve!: (value: boolean) => void
  const pending = new Promise<boolean>((done) => {
    resolve = done
  })
  const beforeLeave = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(pending).mockResolvedValue(true)
  const wrapper = mount(ZTabs, {
    props: { beforeLeave, defaultValue: 'b' },
    slots: {
      default: () => ['a', 'b', 'c'].map(name => h(ZTabPane, { name, label: name })),
    },
  })
  await nextTick()
  const [first, , last] = wrapper.findAll('[role=tab]')
  await first!.trigger('click')
  expect(beforeLeave).toHaveBeenCalledWith('a', 'b')
  expect(wrapper.get('[aria-selected=true]').text()).toBe('b')
  await first!.trigger('click')
  await last!.trigger('click')
  resolve(true)
  await nextTick()
  expect(wrapper.emitted('tabChange')).toEqual([
    ['c'],
  ])
})

it('重排、移除和禁用面板时更新标签顺序和键盘入口', async () => {
  const names = shallowRef(['a', 'b', 'c'])
  const wrapper = mount(ZTabs, {
    slots: {
      default: () => names.value.map(name => h(ZTabPane, {
        key: name,
        name,
        label: name,
        disabled: name === 'b',
      })),
    },
  })
  await nextTick()
  names.value = ['c', 'b', 'a']
  await nextTick()
  expect(wrapper.get('[role=tablist]').text()).toBe('cba')
  names.value = ['b', 'a']
  await nextTick()
  expect(wrapper.get('[aria-selected=true]').text()).toBe('a')
  names.value = ['b']
  await nextTick()
  expect(wrapper.find('[role=tab][tabindex="0"]').exists()).toBe(false)
  expect(wrapper.find('[role=tabpanel]:not([hidden])').exists()).toBe(false)
})

it('编辑操作只发出增删意图，支持局部禁用关闭和自定义键盘入口', async () => {
  const wrapper = mount(ZTabs, {
    props: { editable: true, tabindex: '2' },
    slots: {
      'default': () => [
        h(ZTabPane, { name: 0, label: 'A' }),
        h(ZTabPane, { name: 1, label: 'B', closable: false }),
        h(ZTabPane, { name: 2, label: 'C', disabled: true }),
      ],
      'add-icon': () => '+',
    },
  })
  await nextTick()
  const [first, second] = wrapper.findAll('[role=tab]')
  expect(first!.attributes('tabindex')).toBe('2')
  expect(wrapper.findAll('[aria-label=Close]')).toHaveLength(1)
  await first!.trigger('keydown', { key: 'Delete' })
  await second!.trigger('keydown', { key: 'Backspace' })
  await wrapper.get('[aria-label="Add tab"]').trigger('click')
  expect(wrapper.emitted('edit')).toEqual([
    [0, 'remove'],
    [undefined, 'add'],
  ])
  expect(wrapper.emitted('tabRemove')).toEqual([
    [0],
  ])
  expect(wrapper.emitted('tabAdd')).toHaveLength(1)
  expect(wrapper.findAll('[role=tab]')).toHaveLength(3)
})

it('离开前校验可以阻止外部更新，初始值只在挂载时使用', async () => {
  const wrapper = mount(ZTabs, {
    props: {
      beforeLeave: () => false,
      defaultValue: 'a',
    },
    slots: {
      default: () => ['a', 'b'].map(name => h(ZTabPane, { name, label: name })),
    },
  })
  await nextTick()
  await wrapper.setProps({ defaultValue: 'b' })
  expect(wrapper.get('[aria-selected=true]').text()).toBe('a')
  await wrapper.setProps({ modelValue: 'b' })
  expect(wrapper.get('[aria-selected=true]').text()).toBe('a')
})

it('列表替换标签插槽内容时保留选中项并更新可访问名称', async () => {
  const labels = shallowRef([
    { id: 'a', name: '初稿' },
  ])
  const tabs = mount(ZTabs, {
    slots: {
      default: () => labels.value.map(item => h(ZTabPane, { key: item.id, name: item.id }, {
        label: () => item.name,
      })),
    },
  })
  await nextTick()
  expect(tabs.get('[aria-selected=true]').text()).toBe('初稿')
  labels.value = [
    { id: 'a', name: '定稿' },
  ]
  await nextTick()
  expect(tabs.get('[aria-selected=true]').text()).toBe('定稿')
})
