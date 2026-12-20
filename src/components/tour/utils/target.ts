import type { TourGap, TourStepProps } from '../types'

export function resolveTarget(target: TourStepProps['target']) {
  if (typeof target === 'string') {
    try {
      return document.querySelector<HTMLElement>(target)
    }
    catch {
      return null
    }
  }
  return typeof target === 'function'
    ? target()
    : target ?? null
}

export function targetRect(target: DOMRect, gap: TourGap) {
  const offset = gap.offset ?? 6
  const [x, y] = typeof offset === 'number'
    ? [offset, offset]
    : offset
  return new DOMRect(target.left - x, target.top - y, Math.max(0, target.width + 2 * x), Math.max(0, target.height + 2 * y))
}

// 偶奇填充保留圆角开孔。只有填色的区域拦截指针，透明区域可透传给真实目标。
export function maskPath(width: number, height: number, rect?: DOMRect, radius = 2) {
  const viewport = `M0 0H${width}V${height}H0Z`
  if (!rect)
    return viewport
  const r = Math.max(0, Math.min(radius, rect.width / 2, rect.height / 2))
  const { left, top, right, bottom } = rect
  return `${viewport}M${left + r} ${top}H${right - r}Q${right} ${top} ${right} ${top + r}V${bottom - r}Q${right} ${bottom} ${right - r} ${bottom}H${left + r}Q${left} ${bottom} ${left} ${bottom - r}V${top + r}Q${left} ${top} ${left + r} ${top}Z`
}
