import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { defineComponent, h, inject, nextTick, provide } from 'vue'
import Popover from '../../popover/Popover.vue'
import Tooltip from '../Tooltip.vue'

it('触发器、控制方法和禁用状态共享浮层可见性', async () => {
  const tip = mount(Tooltip, {
    props: { content: 'Save changes', teleported: false, trigger: 'click' },
    slots: { default: '<button>Save</button>' },
  })
  await tip.vm.$nextTick()
  await tip.get('button').trigger('click')
  expect(tip.get('[role=tooltip]').text()).toBe('Save changes')
  await tip.setProps({ disabled: true })
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  await tip.setProps({ disabled: false })
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  await tip.vm.show()
  tip.vm.hide()
  await tip.vm.$nextTick()
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  await tip.vm.show()
  expect(tip.get('[role=tooltip]').text()).toBe('Save changes')
})

it('单向受控时由父层决定显隐，双向绑定等待父层接受变更', async () => {
  const tip = mount(Tooltip, {
    props: {
      content: 'Help',
      trigger: 'click',
      visible: false,
      teleported: false,
    },
    slots: { default: '<button>Details</button>' },
  })
  await nextTick()
  await tip.get('button').trigger('click')
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  await tip.setProps({ visible: true })
  await tip.get('button').trigger('click')
  tip.vm.hide()
  await nextTick()
  expect(tip.get('[role=tooltip]').text()).toBe('Help')
  expect(tip.emitted('update:visible')).toBeUndefined()

  const request = vi.fn()
  await tip.setProps({ 'onUpdate:visible': request })
  await tip.get('button').trigger('click')
  expect(request).toHaveBeenCalledWith(false)
  expect(tip.get('[role=tooltip]').text()).toBe('Help')
  await tip.setProps({ visible: false })
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  await tip.get('button').trigger('click')
  expect(request).toHaveBeenLastCalledWith(true)
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
})

it('外部锚点切换时转移描述和触发事件，保留原有描述和业务点击', async () => {
  const host = mount({
    render: () => h('section', [
      h('button', { 'aria-describedby': 'help', 'class': 'anchor' }),
      h('button'),
    ]),
  }, { attachTo: document.body })
  const [first, second] = host.findAll('button')
  const onClick = vi.fn()
  host.element.addEventListener('click', onClick)
  const tip = mount(Tooltip, {
    attachTo: document.body,
    attrs: { class: 'hint' },
    props: {
      virtualTriggering: true,
      virtualRef: first!.element,
      trigger: 'click',
      content: 'Info',
      popperClass: 'description',
      effect: 'dark',
    },
  })
  await nextTick()
  await first!.trigger('click')
  expect(onClick).toHaveBeenCalledOnce()
  const panel = document.body.querySelector('[role=tooltip]')!
  expect(tip.classes()).toEqual(expect.arrayContaining(['z-popover', 'z-tooltip', 'hint']))
  expect(first!.classes()).toEqual(['anchor'])
  expect(panel.matches('.z-popover__panel.is-open')).toBe(true)
  expect(panel.querySelector('.z-tooltip__content.z-tooltip__content--dark.description')?.textContent).toBe('Info')
  expect(first!.attributes('aria-describedby')).toBe(`help ${panel.id}`)
  await tip.setProps({ virtualRef: second!.element })
  expect(first!.attributes('aria-describedby')).toBe('help')
  expect(second!.attributes('aria-describedby')).toBe(panel.id)
  await second!.trigger('click')
  expect(second!.attributes('aria-describedby')).toBeUndefined()
  await first!.trigger('click')
  expect(document.body.querySelector('[role=tooltip]')).toBeNull()
  await second!.trigger('click')
  tip.unmount()
  expect(second!.attributes('aria-describedby')).toBeUndefined()
})

it('受控虚拟坐标首次显示即定位，更新坐标后可重新测量', async () => {
  let left = 100
  const virtualRef = {
    getBoundingClientRect: () => new DOMRect(left, 70, 30, 20),
  }
  const tip = mount(Tooltip, {
    props: { virtualTriggering: true, visible: true, teleported: false },
    slots: {
      content: () => h('strong', 'Point'),
    },
  })
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  await tip.setProps({ virtualRef })
  await nextTick()
  const panel = tip.get<HTMLElement>('[role=tooltip]')
  expect(panel.get('strong').text()).toBe('Point')
  expect(panel.element.style.left).toBe('115px')
  expect(panel.element.style.top).toBe('102px')
  left = 150
  tip.vm.updatePopper()
  await nextTick()
  expect(panel.element.style.left).toBe('165px')
})

it.each([
  ['left-start', '88px', '70px'],
  ['left-end', '88px', '90px'],
  ['right-start', '142px', '70px'],
  ['right-end', '142px', '90px'],
] as const)('无箭头时 %s 按虚拟坐标边缘对齐', async (placement, left, top) => {
  const tip = mount(Tooltip, {
    props: {
      placement,
      visible: true,
      showArrow: false,
      teleported: false,
      virtualTriggering: true,
      virtualRef: {
        getBoundingClientRect: () => new DOMRect(100, 70, 30, 20),
      },
    },
  })
  await nextTick()
  const { style } = tip.get<HTMLElement>('[role=tooltip]').element
  expect(style.left).toBe(left)
  expect(style.top).toBe(top)
})

it('右键触发时保留普通点击，禁用后恢复系统菜单', async () => {
  const tip = mount(Tooltip, {
    props: { trigger: 'contextmenu', teleported: false },
    slots: { default: '<button>Details</button>' },
  })
  await nextTick()
  const button = tip.get('button')
  const openMenu = () => button.element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
  await button.trigger('click')
  expect(tip.find('[role=tooltip]').exists()).toBe(false)
  expect(openMenu()).toBe(false)
  await nextTick()
  expect(tip.find('[role=tooltip]').exists()).toBe(true)
  await tip.setProps({ disabled: true })
  expect(openMenu()).toBe(true)
})

it('轻点不重复触发悬停，取消手势不展开，Esc 清除描述并保留焦点', async () => {
  vi.useFakeTimers()
  try {
    const tip = mount(Tooltip, {
      attachTo: document.body,
      props: { content: 'Tap', showAfter: 200, teleported: false },
      slots: { default: '<button>Touch</button>' },
    })
    await nextTick()
    const button = tip.get('button')
    await button.trigger('pointerdown', { pointerType: 'touch' })
    await button.trigger('pointercancel', { pointerType: 'touch' })
    await vi.advanceTimersByTimeAsync(200)
    expect(tip.find('[role=tooltip]').exists()).toBe(false)
    for (const visible of [true, false, true]) {
      await button.trigger('pointerdown', { pointerType: 'touch' })
      await tip.trigger('mouseenter')
      await button.trigger('click')
      await vi.advanceTimersByTimeAsync(200)
      expect(tip.find('[role=tooltip]').exists()).toBe(visible)
    }
    button.element.focus()
    expect(button.attributes('aria-describedby')).toBe(tip.get('[role=tooltip]').attributes('id'))
    await button.trigger('keydown', { key: 'Escape' })
    expect(tip.find('[role=tooltip]').exists()).toBe(false)
    expect(button.attributes('aria-describedby')).toBeUndefined()
    expect(document.activeElement).toBe(button.element)
  }
  finally {
    vi.useRealTimers()
  }
})

it('触屏点按原生标签时，焦点转移到关联控件后仍能阅读提示', async () => {
  vi.useFakeTimers()
  try {
    const host = mount({
      template: '<label for="timeout"><span tabindex="0">Timeout</span></label><input id="timeout">',
    }, { attachTo: document.body })
    const text = host.get('span')
    const tip = mount(Tooltip, {
      attachTo: document.body,
      props: {
        virtualTriggering: true,
        virtualRef: text.element,
        content: 'Timeout',
        teleported: false,
      },
    })
    await text.trigger('pointerdown', { pointerType: 'touch' })
    text.element.focus()
    await text.trigger('click')
    host.get('input').element.focus()
    await vi.advanceTimersByTimeAsync(500)
    expect(tip.get('[role=tooltip]').text()).toBe('Timeout')
  }
  finally {
    vi.useRealTimers()
  }
})

it('焦点触发与延时关闭，禁用时取消未完成的提示', async () => {
  vi.useFakeTimers()
  try {
    const tip = mount(Tooltip, {
      props: {
        content: 'Focus',
        ariaLabel: 'Hint',
        trigger: ['focus', 'click'],
        showAfter: 120,
        autoClose: 500,
        teleported: false,
      },
      slots: { default: '<label><input aria-describedby="field"></label>' },
    })
    await nextTick()
    const input = tip.get('input')
    await input.trigger('focusin')
    await tip.setProps({ disabled: true })
    await tip.setProps({ disabled: false })
    await vi.advanceTimersByTimeAsync(120)
    expect(tip.find('[role=tooltip]').exists()).toBe(false)
    await input.trigger('focusin')
    await vi.advanceTimersByTimeAsync(120)
    const panel = tip.get<HTMLElement>('[role=tooltip]')
    expect(panel.attributes('aria-label')).toBe('Hint')
    expect(input.attributes('aria-describedby')).toBe(`field ${panel.attributes('id')}`)
    await vi.advanceTimersByTimeAsync(500)
    expect(tip.find('[role=tooltip]').exists()).toBe(false)
    expect(input.attributes('aria-describedby')).toBe('field')
  }
  finally {
    vi.useRealTimers()
  }
})

it('提示与气泡跨触发器复用面板，切换容器、样式、描述和插槽上下文', async () => {
  const target = mount({
    render: () => h('section'),
  }, { attachTo: document.body })
  const content = defineComponent({
    setup() {
      const label = inject('label')
      return () => h('span', String(label))
    },
  })
  const group = (label: string) => defineComponent({
    setup() {
      provide('label', label)
      return () => label === 'First'
        ? h(Tooltip, { trigger: 'click', ariaLabel: 'Hint', effect: 'dark' }, {
            default: () => h('button', label),
            content: () => h(content),
          })
        : h(Popover, { role: 'dialog', appendTo: target.element as HTMLElement, showArrow: false }, {
            reference: () => h('button', label),
            default: () => h(content),
          })
    },
  })
  const first = group('First')
  const second = group('Second')
  const host = mount({
    render: () => h('section', [
      h(first),
      h(second),
    ]),
  }, { attachTo: document.body })
  const [one, two] = host.findAll('button')
  await one!.trigger('click')
  const panel = document.querySelector<HTMLElement>('[role=tooltip]')!
  expect(panel.textContent).toBe('First')
  expect(panel.getAttribute('aria-label')).toBe('Hint')
  expect(panel.querySelector('.z-popover__arrow')).not.toBeNull()
  expect(one!.attributes('aria-describedby')).toBe(panel.id)
  const id = panel.id
  await one!.trigger('click')
  expect(panel.isConnected).toBe(false)
  expect(one!.attributes('aria-describedby')).toBeUndefined()
  await two!.trigger('click')
  expect(target.get('[role=dialog]').element).toBe(panel)
  expect(panel.textContent).toBe('Second')
  expect(panel.id).not.toBe(id)
  expect(two!.attributes('aria-controls')).toBe(panel.id)
  expect(panel.hasAttribute('aria-label')).toBe(false)
  expect(panel.querySelector('.z-popover__arrow')).toBeNull()
  host.unmount()
  expect(panel.isConnected).toBe(false)
})
