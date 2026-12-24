import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Popover from '../Popover.vue'

const slots = {
  reference: () => h('button', 'Details'),
  default: () => 'Panel body',
}

it('只在打开期间监听外部点击，连续开关和卸载不累积监听', async () => {
  const add = vi.spyOn(window, 'addEventListener')
  const remove = vi.spyOn(window, 'removeEventListener')
  try {
    const host = mount(Popover, {
      slots,
      props: { modelValue: false },
    })
    const listeners = () => add.mock.calls.filter(([type, handler]) =>
      (type === 'click' || type === 'pointerdown')
      && !remove.mock.calls.some(([name, fn]) => name === type && fn === handler))
    await nextTick()
    expect(listeners()).toHaveLength(0)
    await host.setProps({ modelValue: true })
    expect(listeners()).toHaveLength(2)
    await host.setProps({ modelValue: false })
    expect(listeners()).toHaveLength(0)
    await host.setProps({ modelValue: true })
    expect(listeners()).toHaveLength(2)
    host.unmount()
    expect(listeners()).toHaveLength(0)
  }
  finally {
    add.mockRestore()
    remove.mockRestore()
  }
})

it('并发面板只挂一组视口监听，最后一个面板卸载时释放', async () => {
  const add = vi.spyOn(window, 'addEventListener')
  const remove = vi.spyOn(window, 'removeEventListener')
  try {
    const first = mount(Popover, { slots })
    const second = mount(Popover, { slots })
    const viewport = (type: string) => type === 'resize' || type === 'scroll'
    const added = () => add.mock.calls.filter(([type]) => viewport(type))
    const removed = () => remove.mock.calls.filter(([type]) => viewport(type))
    await nextTick()
    expect(added()).toHaveLength(0)
    await first.vm.open()
    await second.vm.open()
    expect(added()).toHaveLength(2)
    first.unmount()
    expect(removed()).toHaveLength(0)
    second.unmount()
    expect(removed()).toHaveLength(2)
    for (const [type, listener] of added())
      expect(removed().some(([name, handler]) => name === type && listener === handler)).toBe(true)
  }
  finally {
    add.mockRestore()
    remove.mockRestore()
  }
})

it('toggles from its reference and honors disabled', async () => {
  const popover = mount(Popover, {
    attachTo: document.body,
    attrs: { class: 'details' },
    props: {
      teleported: false,
      role: 'dialog',
      arrowSurfaceClass: 'surface',
      popperClass: { info: true },
    },
    slots,
  })
  await nextTick()
  await popover.get('button').trigger('click')
  expect(popover.classes()).toEqual(expect.arrayContaining(['z-popover', 'details']))
  expect(popover.get('.z-popover__panel.is-open.info[role=dialog]').text()).toBe('Panel body')
  expect(popover.get('.z-popover__arrow').classes()).toContain('surface')
  expect(popover.emitted('open')).toHaveLength(1)
  await popover.get('button').trigger('click')
  await nextTick()
  expect(popover.emitted('close')).toHaveLength(1)
  await popover.setProps({ disabled: true })
  await popover.get('button').trigger('click')
  expect(popover.emitted('open')).toHaveLength(1)
})

it('exposes programmatic open and close with the same model contract', async () => {
  const popover = mount(Popover, {
    props: { teleported: false },
    slots,
  })
  popover.vm.open()
  await nextTick()
  popover.vm.close()
  await nextTick()
  expect(popover.emitted('update:modelValue')).toEqual([
    [true],
    [false],
  ])
})

it('滚动取消尚未显示的悬停提示', async () => {
  vi.useFakeTimers()
  try {
    const host = mount({
      render: () => h('section', [
        h(Popover, {
          role: 'tooltip',
          trigger: 'hover',
          showAfter: 100,
          teleported: false,
        }, slots),
      ]),
    }, { attachTo: document.body })
    await nextTick()
    await host.get('.z-popover').trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(20)
    await host.trigger('scroll')
    await vi.advanceTimersByTimeAsync(100)
    expect(host.find('[role=tooltip]').exists()).toBe(false)
  }
  finally {
    vi.useRealTimers()
  }
})
