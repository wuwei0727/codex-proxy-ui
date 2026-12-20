import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h, nextTick, shallowRef } from 'vue'
import Popconfirm from '../Popconfirm.vue'

const reference = () => h('button', 'Remove')

it('打开时标识确认面板并移入焦点，取消和 Esc 归还焦点', async () => {
  const host = mount(Popconfirm, {
    attachTo: document.body,
    props: {
      title: 'Remove this item?',
      teleported: false,
      hideAfter: 0,
    },
    slots: { reference },
  })
  await nextTick()
  const trigger = host.get('button')
  trigger.element.focus()
  expect(trigger.attributes('aria-haspopup')).toBe('dialog')
  expect(trigger.attributes('aria-expanded')).toBe('false')
  await trigger.trigger('click')
  await nextTick()
  const dialog = host.get('[role=dialog]')
  expect(dialog.attributes('aria-label')).toBe('Remove this item?')
  expect(dialog.get('.z-popconfirm__content').element).toBe(document.activeElement)
  expect(trigger.attributes('aria-controls')).toBe(dialog.attributes('id'))
  expect(trigger.attributes('aria-expanded')).toBe('true')
  const [cancel, confirm] = dialog.findAll('.z-popconfirm__actions button')
  expect(cancel!.text()).toBe('Cancel')
  expect(cancel!.classes()).toContain('z-button--text')
  expect(confirm!.text()).toBe('Confirm')
  expect(confirm!.classes()).toContain('z-button--primary')
  await cancel!.trigger('click')
  expect(host.emitted('cancel')).toEqual([
    [
      expect.any(MouseEvent),
    ],
  ])
  expect(host.find('[role=dialog]').exists()).toBe(false)
  expect(document.activeElement).toBe(trigger.element)
  await trigger.trigger('click')
  await nextTick()
  await host.get('[role=dialog]').trigger('keydown', { key: 'Escape' })
  expect(host.find('[role=dialog]').exists()).toBe(false)
  expect(host.emitted('confirm')).toBeUndefined()
  expect(host.emitted('cancel')).toHaveLength(1)
  expect(document.activeElement).toBe(trigger.element)
})

it('禁用停止触发，按钮文案和宽度可配置，默认延迟关闭时不重复确认', async () => {
  vi.useFakeTimers()
  try {
    const host = mount(Popconfirm, {
      attachTo: document.body,
      props: {
        title: 'Remove?',
        disabled: true,
        width: '220',
        hideIcon: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Keep',
        confirmButtonType: 'danger',
      },
      slots: { reference },
    })
    await nextTick()
    await host.get('button').trigger('click')
    expect(document.body.querySelector('[role=dialog]')).toBeNull()
    await host.setProps({ disabled: false })
    await host.get('button').trigger('click')
    const panel = document.body.querySelector('[role=dialog]')!
    expect(panel.querySelector('svg')).toBeNull()
    expect(panel.querySelector('[style*="width: 220px"]')).not.toBeNull()
    const buttons = Array.from(panel.querySelectorAll('button'))
    expect(buttons.map(button => button.textContent)).toEqual(['Keep', 'Delete'])
    buttons[1]!.click()
    buttons[1]!.click()
    buttons[0]!.click()
    expect(host.emitted('confirm')).toEqual([
      [
        expect.any(MouseEvent),
      ],
    ])
    expect(host.emitted('cancel')).toBeUndefined()
    await vi.advanceTimersByTimeAsync(199)
    expect(panel.isConnected).toBe(true)
    await vi.advanceTimersByTimeAsync(1)
    expect(panel.isConnected).toBe(false)
  }
  finally {
    vi.useRealTimers()
  }
})

it('自定义操作等待异步成功后再确认，失败时保留重试入口', async () => {
  const save = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true)
  const confirmed = vi.fn()
  const visible = shallowRef(false)
  const pending = shallowRef(false)
  const host = mount({
    render: () => h(Popconfirm, {
      'title': 'Apply?',
      'visible': visible.value,
      'onUpdate:visible': (value: boolean) => {
        if (!pending.value)
          visible.value = value
      },
      'teleported': false,
      'hideAfter': 0,
      'onConfirm': confirmed,
    }, {
      reference,
      actions: ({ confirm }: { confirm: (event: MouseEvent) => void }) => h('button', {
        disabled: pending.value,
        async onClick(event: MouseEvent) {
          pending.value = true
          const success = await save()
          pending.value = false
          if (success)
            confirm(event)
        },
      }, 'Apply'),
    }),
  })
  await nextTick()
  await host.get('button').trigger('click')
  await host.get('[role=dialog] button').trigger('click')
  expect(host.find('[role=dialog]').exists()).toBe(true)
  expect(confirmed).not.toHaveBeenCalled()
  await host.get('[role=dialog] button').trigger('click')
  await nextTick()
  expect(confirmed).toHaveBeenCalledOnce()
  expect(host.find('[role=dialog]').exists()).toBe(false)
})

it('外部触发与持久面板保留插槽内容，实例方法关闭', async () => {
  const trigger = mount({ render: reference }, { attachTo: document.body })
  const host = mount(Popconfirm, {
    attachTo: document.body,
    props: {
      title: 'Confirm?',
      persistent: true,
      hideAfter: 0,
      teleported: false,
      virtualTriggering: true,
      virtualRef: trigger.element as HTMLElement,
    },
    slots: {
      actions: () => h('input'),
    },
  })
  await nextTick()
  await trigger.trigger('click')
  const input = host.get('input')
  expect(host.classes()).toEqual(expect.arrayContaining(['z-popconfirm', 'is-open']))
  expect(input.isVisible()).toBe(true)
  await input.setValue('test')
  host.vm.hide()
  await nextTick()
  expect(host.get('.z-popover__panel').classes()).not.toContain('is-open')
  expect(input.isVisible()).toBe(false)
  await trigger.trigger('click')
  expect(host.get('input').element.value).toBe('test')
})
