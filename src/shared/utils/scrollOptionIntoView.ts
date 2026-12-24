export function scrollOptionIntoView(wrap: HTMLElement, option: Element | undefined | null) {
  if (!option) {
    wrap.scrollTop = 0
    return
  }
  // 只滚动菜单自身，避免键盘定位选项时带动弹窗或页面滚动。
  const wrapRect = wrap.getBoundingClientRect()
  const optionRect = option.getBoundingClientRect()
  if (optionRect.top < wrapRect.top)
    wrap.scrollTop -= wrapRect.top - optionRect.top
  else if (optionRect.bottom > wrapRect.bottom)
    wrap.scrollTop += optionRect.bottom - wrapRect.bottom
}
