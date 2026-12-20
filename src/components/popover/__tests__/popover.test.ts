import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Popover from '../Popover.vue'

const slots = {
  reference: () => h('button', 'Details'),
  default: () => 'Panel body',
}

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
