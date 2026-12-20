import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, h, inject, nextTick, shallowRef } from 'vue'
import { en, zhHans } from '../../../locale'
import { createMessage, ZMessage } from '../index'

function messages() {
  return Array.from(document.querySelectorAll<HTMLElement>('[role=alert]'))
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
    ],
  })
})

afterEach(async () => {
  ZMessage.closeAll()
  await vi.runAllTimersAsync()
  vi.useRealTimers()
  expect(messages()).toHaveLength(0)
})

it('默认在顶部显示纯文本，三秒后关闭，持续消息可通过句柄关闭一次', async () => {
  const onClose = vi.fn()
  ZMessage('<strong>Text</strong>')
  const persistent = ZMessage.warning({ message: 'Warning', duration: 0, onClose })
  const [first] = messages()
  expect(first!.textContent).toBe('<strong>Text</strong>')
  expect(first!.querySelector('strong, button')).toBeNull()
  expect(first!.style.top).toBe('16px')
  expect(first!.getAttribute('aria-atomic')).toBe('true')
  await vi.advanceTimersByTimeAsync(2999)
  expect(messages()).toHaveLength(2)
  await vi.advanceTimersByTimeAsync(100)
  expect(messages().map(item => item.textContent)).toEqual(['Warning'])
  persistent.close()
  persistent.close()
  await nextTick()
  expect(onClose).toHaveBeenCalledExactlyOnceWith()
})

it('同一位置按正文合并，更新次数和类型，沿用首条关闭回调并重新计时', async () => {
  const onClose = vi.fn()
  const options = { message: 'Sync', duration: 1000, grouping: true }
  const first = ZMessage.primary({ ...options, repeatNum: 2, onClose })
  await vi.advanceTimersByTimeAsync(900)
  const grouped = ZMessage.error(options)
  ZMessage.error({ ...options, placement: 'bottom' })
  await nextTick()
  expect(grouped).toBe(first)
  expect(messages().map(item => item.textContent)).toEqual(['Sync3', 'Sync'])
  ZMessage.closeAll('primary')
  ZMessage.closeAllByPlacement('bottom')
  await vi.advanceTimersByTimeAsync(999)
  expect(messages().map(item => item.textContent)).toEqual(['Sync3'])
  expect(onClose).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(onClose).toHaveBeenCalledOnce()
})

it('不同挂载容器独立合并和堆叠，同一容器可以用选择器或元素指定', async () => {
  const target = document.createElement('div')
  target.id = 'isolated-messages'
  document.body.append(target)
  try {
    const options = { message: 'Saved', grouping: true }
    const first = ZMessage(options)
    const second = ZMessage({ ...options, appendTo: target })
    expect(second).not.toBe(first)
    expect(ZMessage({ ...options, appendTo: '#isolated-messages' })).toBe(second)
    ZMessage({ message: 'Next', appendTo: target })
    await nextTick()
    const alerts = target.querySelectorAll<HTMLElement>('[role=alert]')
    expect(alerts[0]!.textContent).toBe('Saved2')
    expect(alerts[0]!.style.top).toBe('16px')
    expect(alerts[1]!.style.top).toBe('32px')
    second.close()
    await nextTick()
    expect(alerts[1]!.style.top).toBe('16px')
    expect(messages().some(item => item.textContent === 'Saved')).toBe(true)
  }
  finally {
    target.remove()
  }
})

it('按实际高度堆叠，层级遵循打开顺序，按类型关闭后补位', async () => {
  ZMessage.success({ message: 'First', offset: 24 })
  Object.defineProperty(messages()[0]!, 'offsetHeight', { value: 48 })
  ZMessage.info('Second')
  ZMessage.success({ message: 'Third', placement: 'bottom-right' })
  const [first, second, third] = messages()
  expect(first!.style.top).toBe('24px')
  expect(second!.style.top).toBe('88px')
  expect(Number(second!.style.zIndex)).toBeGreaterThan(Number(first!.style.zIndex))
  expect(third!.style.bottom).toBe('16px')
  ZMessage.closeAll('success')
  await vi.advanceTimersByTimeAsync(100)
  expect(messages()).toEqual([second])
  expect(second!.style.top).toBe('16px')
})

it('找不到挂载目标或位置无效时回到默认位置，保留自定义图标和类名', () => {
  ZMessage({
    message: 'Updated',
    appendTo: '#missing',
    // @ts-expect-error 验证 JavaScript 调用方传入非法位置时的回退
    placement: 'unknown',
    icon: () => h('i'),
    customClass: [
      'result',
      { saved: true },
    ],
  })
  const [item] = messages()
  expect(item!.matches('.z-message.result.saved')).toBe(true)
  expect(item!.querySelector('.z-message__icon[aria-hidden=true] i')).not.toBeNull()
  expect(item!.querySelector('.z-message__content')?.textContent).toBe('Updated')
  expect(item!.style.top).toBe('16px')
})

it('悬停和键盘聚焦均阻止自动关闭，离开后重新计时', async () => {
  const onClose = vi.fn()
  ZMessage({
    message: 'Review',
    duration: 1000,
    showClose: true,
    onClose,
  })
  const [item] = messages()
  await vi.advanceTimersByTimeAsync(900)
  item!.dispatchEvent(new MouseEvent('mouseenter'))
  await vi.advanceTimersByTimeAsync(1100)
  expect(onClose).not.toHaveBeenCalled()
  const button = item!.querySelector('button')!
  button.focus()
  item!.dispatchEvent(new MouseEvent('mouseleave'))
  await vi.advanceTimersByTimeAsync(1100)
  expect(onClose).not.toHaveBeenCalled()
  button.blur()
  await vi.advanceTimersByTimeAsync(999)
  expect(onClose).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  expect(onClose).toHaveBeenCalledOnce()
})

it('自定义容器中的关闭按钮关联正文并跟随语言，关闭后清理挂载节点', async () => {
  const locale = shallowRef(zhHans)
  const show = createMessage({ locale })
  const target = document.createElement('section')
  target.id = 'message-target'
  document.body.append(target)
  try {
    show({
      message: 'Saved',
      appendTo: '#message-target',
      showClose: true,
      duration: 0,
    })
    ZMessage.closeAll()
    const button = target.querySelector('button')!
    expect(button.getAttribute('aria-label')).toBe('关闭')
    expect(document.getElementById(button.getAttribute('aria-describedby')!)?.textContent).toBe('Saved')
    locale.value = en
    await nextTick()
    expect(button.getAttribute('aria-label')).toBe('Close')
    button.click()
    await vi.advanceTimersByTimeAsync(100)
    expect(target.childElementCount).toBe(0)
  }
  finally {
    show.closeAll()
    target.remove()
  }
})

it('传入的 VNode 与渲染函数继承应用上下文，HTML 需明确开启，Esc 关闭消息', async () => {
  const app = createApp({}).provide('label', 'Injected')
  const Content = () => h('b', inject<string>('label'))
  ZMessage(h(Content), app._context)
  ZMessage.success(() => h(Content), app._context)
  ZMessage({ message: '<em>HTML</em>', dangerouslyUseHTMLString: true })
  expect(messages().map(item => item.querySelector('b, em')?.textContent)).toEqual(['Injected', 'Injected', 'HTML'])
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }))
  await vi.advanceTimersByTimeAsync(100)
  expect(messages()).toHaveLength(3)
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
  await vi.advanceTimersByTimeAsync(100)
  expect(messages()).toHaveLength(0)
})
