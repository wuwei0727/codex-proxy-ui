import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import { createMessage } from '../../message/service'
import { createNotification } from '../service'
import '../../../styles/index.css'

const notify = createNotification()
afterEach(async () => {
  notify.closeAll()
  await expect.poll(() => document.querySelectorAll('[role=alert]').length).toBe(0)
})

it('挂载点移位时保留消息和通知，悬停期间移除挂载点也会销毁两者', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const message = createMessage()
  const onClose = vi.fn()
  try {
    const options = {
      appendTo: host,
      message: 'Saved',
      duration: 0,
      onClose,
    }
    message(options)
    notify(options)
    await nextTick()
    const alerts = host.querySelectorAll('[role=alert]')
    expect(alerts).toHaveLength(2)
    for (const alert of alerts)
      alert.dispatchEvent(new MouseEvent('mouseenter'))
    document.body.prepend(host)
    await nextTick()
    await nextTick()
    expect(onClose).not.toHaveBeenCalled()
    host.remove()
    await expect.poll(() => host.childElementCount).toBe(0)
    expect(onClose).toHaveBeenCalledTimes(2)
  }
  finally {
    message.closeAll()
    host.remove()
  }
})

it('deduplicates matching notices within a position and removes only the closed handle', async () => {
  const options = {
    title: 'Saved',
    message: 'Changes applied',
    duration: 0,
    deduplicate: true,
  }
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
  notify.info({
    title: 'Info',
    customClass: 'account-notice',
    message: '<strong>Text</strong>',
    duration: 0,
    onClick,
    onClose,
  })
  const alert = page.getByRole('alert')
  expect(alert.element().matches('.z-notification.z-notification--info.account-notice')).toBe(true)
  expect(alert.element().querySelector('.z-notification__title')?.textContent).toBe('Info')
  expect(alert.element().querySelector('.z-notification__close')).toBe(alert.getByRole('button').last().element())
  expect(alert.element().textContent).toContain('<strong>Text</strong>')
  expect(alert.element().querySelector('strong')).toBeNull()
  await alert.getByRole('button').first().click()
  expect(onClick).toHaveBeenCalledOnce()
  await alert.getByRole('button').last().click()
  await expect.poll(() => onClose.mock.calls.length).toBe(1)
})

it('auto-dismisses timed notices and leaves persistent notices mounted', async () => {
  // 上一个测试的指针停在右上角的关闭按钮，避免新通知立即进入悬停暂停。
  notify.warning({
    message: 'Temporary',
    position: 'bottom-left',
    duration: 80,
    progress: true,
  })
  notify.error({
    message: 'Persistent',
    duration: 0,
    progress: true,
    showClose: false,
  })
  await expect.poll(() => document.querySelectorAll('[role=alert]').length).toBe(1)
  const persistent = page.getByRole('alert').element()
  expect(persistent.textContent).toContain('Persistent')
  expect(persistent.querySelector('rect[stroke-dasharray], [role=progressbar]')).toBeNull()
})

it('pauses the dismissal timer on hover and continues after the pointer leaves', async () => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'performance',
    ],
  })
  try {
    const onClose = vi.fn()
    // 避开右上角关闭按钮留下的指针。直接派发事件，避免浏览器定位等待推进模拟时钟。
    notify.info({
      message: 'Review',
      position: 'bottom-left',
      duration: 1000,
      progress: {
        showText: true,
        format: value => `Left ${value}`,
      },
      onClose,
    })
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

it('图标倒计时沿主题圆角缩短，悬停暂停，移开继续', async () => {
  applyTheme(document.documentElement, createTheme({
    scheme: 'dark',
    customization: {
      seed: { borderRadius: 6 },
    },
  }))
  notify.success({
    title: '备份完成',
    message: '已保存 12 项配置',
    icon: 'i',
    position: 'bottom-left',
    duration: 4500,
    progress: true,
  })
  const notice = page.getByRole('alert').element()
  const tile = notice.querySelector('i')!.parentElement!
  const ring = tile.querySelector('rect')!
  expect(notice.querySelector('[role=progressbar]')).toBeNull()
  expect(ring.getBoundingClientRect().width).toBe(tile.clientWidth)
  expect(getComputedStyle(ring).rx).toBe(getComputedStyle(tile).borderRadius)
  expect(getComputedStyle(ring).stroke).toBe(getComputedStyle(tile).color)
  const offset = () => Number(ring.getAttribute('stroke-dashoffset'))
  await expect.poll(offset).toBeLessThan(-5)
  notice.dispatchEvent(new MouseEvent('mouseenter'))
  await nextTick()
  const paused = offset()
  await new Promise(requestAnimationFrame)
  expect(offset()).toBe(paused)
  notice.dispatchEvent(new MouseEvent('mouseleave'))
  await expect.poll(offset).toBeLessThan(paused)
})

it('无图标时保留底部倒计时条，暂停时填充宽度与剩余时间一致', async () => {
  applyTheme(document.documentElement, createTheme())
  notify({
    type: '',
    message: '已保存',
    position: 'bottom-left',
    duration: 3000,
    progress: true,
  })
  const notice = page.getByRole('alert').element()
  const progress = notice.querySelector('[role=progressbar]')!
  const track = progress.firstElementChild!
  const fill = track.firstElementChild!
  await expect.poll(() => Number(progress.getAttribute('aria-valuenow'))).toBeLessThan(90)
  notice.dispatchEvent(new MouseEvent('mouseenter'))
  await nextTick()
  const value = Number(progress.getAttribute('aria-valuenow'))
  const card = notice.getBoundingClientRect()
  const rail = track.getBoundingClientRect()
  expect(rail.left - card.left).toBeGreaterThan(8)
  expect(card.right - rail.right).toBeCloseTo(rail.left - card.left)
  expect(card.bottom - rail.bottom).toBeGreaterThan(8)
  expect(rail.height).toBe(3)
  expect(getComputedStyle(track).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  expect(fill.getBoundingClientRect().width / rail.width * 100).toBeCloseTo(value, 1)
  await new Promise(requestAnimationFrame)
  expect(Number(progress.getAttribute('aria-valuenow'))).toBe(value)
})
