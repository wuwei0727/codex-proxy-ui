export function isComposingKey(event: KeyboardEvent) {
  // 部分输入法在确认候选词时已结束 composition，只保留 229 键码
  return event.isComposing || event.keyCode === 229
}

// 首尾和翻页按列表边界截断，方向键的循环规则由各组件处理。
export function getListJumpIndex(key: string, active: number, count: number, disabled?: (index: number) => boolean) {
  let start: number
  switch (key) {
    case 'Home':
      start = 0
      break
    case 'End':
      start = count - 1
      break
    case 'PageUp':
      start = Math.max(0, active - 10)
      break
    case 'PageDown':
      start = Math.min(count - 1, active + 10)
      break
    default: return
  }
  const step = key === 'End' || key === 'PageUp'
    ? -1
    : 1
  // 优先向翻页方向跳过禁用项，到达边界后再向反方向查找。
  for (let i = start; i >= 0 && i < count; i += step) {
    if (!disabled?.(i))
      return i
  }
  for (let i = start - step; i >= 0 && i < count; i -= step) {
    if (!disabled?.(i))
      return i
  }
  return -1
}
