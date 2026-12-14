import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'
import { createNotification } from '../service'
import '../../../styles/index.css'

const notify = createNotification()
afterEach(async () => {
  notify.closeAll()
  await expect.poll(() => document.querySelectorAll('[role=alert]').length).toBe(0)
})

it('deduplicates matching notices within a position and removes only the closed handle', async () => {
  const options = { title: 'Saved', message: 'Changes applied', duration: 0, deduplicate: true }
  const first = notify.success(options)
  notify.success(options)
  notify.success({ ...options, position: 'bottom-left' })
  expect(document.querySelectorAll('[role=alert]')).toHaveLength(2)
  first.close()
  await expect.poll(() => document.querySelectorAll('[role=alert]').length).toBe(1)
  expect(page.getByRole('alert').element().textContent).toContain('Changes applied')
})

it('escapes ordinary HTML, dispatches its action and dismisses through the labelled close button', async () => {
  const onClick = vi.fn()
  const onClose = vi.fn()
  notify.info({ title: 'Info', message: '<strong>Text</strong>', duration: 0, onClick, onClose })
  const alert = page.getByRole('alert')
  expect(alert.element().textContent).toContain('<strong>Text</strong>')
  expect(alert.element().querySelector('strong')).toBeNull()
  await alert.getByRole('button').first().click()
  expect(onClick).toHaveBeenCalledOnce()
  await alert.getByRole('button').last().click()
  await expect.poll(() => onClose.mock.calls.length).toBe(1)
})

it('auto-dismisses timed notices and leaves persistent notices mounted', async () => {
  notify.warning({ message: 'Temporary', duration: 80, progress: true })
  notify.error({ message: 'Persistent', duration: 0, showClose: false })
  await expect.poll(() => document.querySelectorAll('[role=alert]').length).toBe(1)
  expect(page.getByRole('alert').element().textContent).toContain('Persistent')
})

it('pauses the dismissal timer on hover and continues after the pointer leaves', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance'] })
  try {
    const onClose = vi.fn()
    // 避开右上角关闭按钮留下的指针。直接派发事件，避免浏览器定位等待推进模拟时钟。
    notify.info({ message: 'Review', position: 'bottom-left', duration: 1000, progress: { showText: true, format: value => `Left ${value}` }, onClose })
    const notice = page.getByRole('alert').element()
    await vi.advanceTimersByTimeAsync(300)
    notice.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    await vi.advanceTimersByTimeAsync(1500)
    expect(notice.textContent).toContain('Left 70')
    expect(onClose).not.toHaveBeenCalled()
    notice.dispatchEvent(new MouseEvent('mouseleave'))
    await nextTick()
    await vi.advanceTimersByTimeAsync(699)
    expect(onClose).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(onClose).toHaveBeenCalledOnce()
  }
  finally {
    vi.useRealTimers()
  }
})

it('stacks notices per container and closes the gap left by a dismissed notice', async () => {
  const target = document.createElement('section')
  document.body.append(target)
  try {
    const first = notify({ message: 'First', appendTo: target, duration: 0 })
    notify({ message: 'Second', appendTo: target, duration: 0 })
    const [top, bottom] = target.querySelectorAll<HTMLElement>('[role=alert]')
    await expect.poll(() => Number.parseFloat(top!.style.top)).toBeGreaterThan(0)
    const start = top!.style.top
    await expect.poll(() => Number.parseFloat(bottom!.style.top)).toBeGreaterThan(Number.parseFloat(start) + top!.offsetHeight)
    first.close()
    await expect.poll(() => bottom!.style.top).toBe(start)
  }
  finally {
    notify.closeAll()
    await expect.poll(() => target.childElementCount).toBe(0)
    target.remove()
  }
})
