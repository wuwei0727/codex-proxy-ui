import { afterEach, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { createMessage } from '../service'
import '../../../styles/index.css'

const message = createMessage()
afterEach(async () => {
  message.closeAll()
  await expect.poll(() => document.querySelector('[role=alert]')).toBeNull()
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
