import type { SplitterPanelProps } from '../types'
import { clamp } from 'es-toolkit'

function pixels(value: string | number | undefined, total: number) {
  if (value == null)
    return
  const n = Number.parseFloat(String(value))
  if (!Number.isFinite(n))
    return
  return typeof value === 'string' && value.endsWith('%')
    ? n * total / 100
    : n
}

export function bounds(panel: SplitterPanelProps, total: number) {
  const min = clamp(pixels(panel.min, total) ?? 0, 0, total)
  return {
    min,
    max: clamp(pixels(panel.max, total) ?? total, min, total),
  }
}

// 先分配指定尺寸，剩余空间由未指定尺寸的面板均分，达到上下限后再分配余量。
export function distribute(items: SplitterPanelProps[], total: number) {
  const limits = items.map(item => bounds(item, total))
  const fixed = items.map(item => pixels(item.size, total))
  const requested = fixed.reduce<number>((sum, n) => sum + (n ?? 0), 0)
  const count = fixed.filter(n => n == null).length
  const scale = requested && (requested > total || !count)
    ? total / requested
    : 1
  const free = count
    ? Math.max(0, total - requested) / count
    : 0
  const result = fixed.map((n, i) => n === 0
    ? 0
    : clamp(n == null
        ? free
        : n * scale, limits[i]!.min, limits[i]!.max))
  let remaining = total - result.reduce((a, b) => a + b, 0)
  for (const auto of [true, false]) {
    let candidates = result.map((_, i) => i).filter(i => auto
      ? fixed[i] == null
      : fixed[i] !== 0)
    while (candidates.length && Math.abs(remaining) > 0.001) {
      const delta = remaining / candidates.length
      candidates = candidates.filter((i) => {
        const current = result[i]!
        const next = clamp(current + delta, limits[i]!.min, limits[i]!.max)
        remaining -= next - current
        result[i] = next
        return next > limits[i]!.min && next < limits[i]!.max
      })
    }
  }
  return result
}

export function range(a: SplitterPanelProps, b: SplitterPanelProps, total: number, pair: number) {
  const left = bounds(a, total)
  const right = bounds(b, total)
  return {
    min: Math.max(left.min, pair - right.max),
    max: Math.min(left.max, pair - right.min),
  }
}
