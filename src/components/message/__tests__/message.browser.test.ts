import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import { compositeOnBackground } from '../../../theme/core/color'
import { createMessage } from '../service'
import '../../../styles/index.css'

const message = createMessage()
afterEach(async () => {
  message.closeAll()
  await expect.poll(() => document.querySelector('[role=alert]')).toBeNull()
})

it.each(['light', 'dark'] as const)('%s 模式下消息共用浮层底色和正文色，图标标识类型', async (scheme) => {
  const theme = createTheme({ scheme })
  applyTheme(document.documentElement, theme)
  const { tokens } = theme
  const background = tokens['color-bg-elevated']
  const color = (element: Element) => compositeOnBackground(getComputedStyle(element).color, background)
  const types = [
    'primary',
    'success',
    'info',
    'warning',
    'error',
  ] as const
  for (const type of types)
    message({ type, message: type, duration: 0 })
  await nextTick()
  for (const type of types) {
    const item = document.querySelector(`.z-message--${type}`)!
    const icon = item.querySelector('.z-message__icon svg')!
    const content = item.querySelector('.z-message__content')!
    expect(compositeOnBackground(getComputedStyle(item).backgroundColor, tokens['color-text'])).toBe(background)
    expect(icon.getBoundingClientRect().width).toBe(16)
    expect(color(icon)).toBe(tokens[`color-${type}-text`])
    expect(color(content)).toBe(tokens['color-text'])
    expect(getComputedStyle(content).fontWeight).toBe('500')
  }
})

it('带计数的消息保持单行高度，关闭按钮两侧留白均衡，悬停时只改变图标颜色', async () => {
  const theme = createTheme()
  applyTheme(document.documentElement, theme)
  message.info({ message: 'Saved', duration: 0 })
  const reminder = {
    message: 'Draft',
    grouping: true,
    showClose: true,
    duration: 0,
  }
  message.warning(reminder)
  message.warning(reminder)
  await nextTick()

  const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
  const item = bounds('.z-message--warning')
  const icon = bounds('.z-message--warning .z-message__icon')
  const close = bounds('.z-message__close')
  const glyph = bounds('.z-message__close svg')
  expect(item.height).toBe(bounds('.z-message--info').height)
  expect(close.width).toBe(Number.parseFloat(theme.tokens['control-height-sm']))
  expect(close.height).toBe(close.width)
  expect(close.left).toBeGreaterThan(bounds('.z-message__badge').right)
  expect(Math.abs((icon.left - item.left) - (item.right - glyph.right))).toBeLessThanOrEqual(2)

  const button = page.getByRole('button')
  await button.hover()
  const style = getComputedStyle(button.element())
  await expect.poll(() => compositeOnBackground(style.color, theme.tokens['color-bg-elevated'])).toBe(theme.tokens['color-text'])
  expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)')
})

it.each(['top', 'bottom'] as const)('%s 消息沿所在边缘进入，三种水平对齐在动画期间保持不变', async (side) => {
  for (const placement of [side, `${side}-left`, `${side}-right`] as const)
    message({ message: placement, duration: 0, placement })
  await nextTick()
  const notices = Array.from(document.querySelectorAll<HTMLElement>('[role=alert]'))
  const start = notices.map(item => item.getBoundingClientRect())
  expect(start).toHaveLength(3)
  await expect.poll(() => notices.every(item => getComputedStyle(item).opacity === '1')).toBe(true)
  for (const [i, item] of notices.entries()) {
    const end = item.getBoundingClientRect()
    expect(start[i]!.left).toBeCloseTo(end.left)
    expect(start[i]!.top - end.top).toBeCloseTo(side === 'top'
      ? -end.height
      : end.height)
    expect(side === 'top'
      ? end.top
      : innerHeight - end.bottom).toBeCloseTo(16)
  }
  const centered = notices[0]!.getBoundingClientRect()
  expect(centered.left + centered.width / 2).toBeCloseTo(innerWidth / 2)
})
