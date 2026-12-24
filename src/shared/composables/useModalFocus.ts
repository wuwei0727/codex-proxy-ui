import type { Ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { nextTick, onBeforeUnmount } from 'vue'
import { captureModalFocus, releaseModalFocus, rememberModalFocus } from '../utils/dialogFocus'
import { focusableElements } from '../utils/focusable'
import { useEscapeLayer } from './useEscapeLayer'

export function useModalFocus(panel: Readonly<Ref<HTMLElement | null>>, options: {
  isOpen: () => boolean
  onEscape: () => void | false
}) {
  const handleEscape = useEscapeLayer(options.isOpen, options.onEscape)
  let previouslyFocused: WeakRef<HTMLElement>[] = []

  function rememberFocus() {
    previouslyFocused = captureModalFocus(document.activeElement)
  }

  function focusInitial() {
    if (!panel.value || !options.isOpen())
      return
    rememberModalFocus(panel.value, previouslyFocused, options.isOpen)
    const first = focusableElements(panel.value, 1)[0]
    ;(first ?? panel.value).focus()
  }

  useEventListener(panel, 'focusout', async (event) => {
    if (event.relatedTarget || !options.isOpen())
      return
    // 禁用或卸载当前控件会让焦点落到 body，等渲染完成再恢复，避免抢走新浮层的焦点。
    await nextTick()
    if (options.isOpen() && document.activeElement === document.body)
      panel.value?.focus({ preventScroll: true })
  })

  function handleKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || !options.isOpen())
      return
    if (event.key === 'Escape')
      return handleEscape(event)
    if (event.key !== 'Tab' || !panel.value)
      return
    const focusable = focusableElements(panel.value)
    let active = document.activeElement
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement
    const first = focusable[0]
    const last = focusable.at(-1)
    if (!focusable.includes(active as HTMLElement)
      || (event.shiftKey
        ? active === first
        : active === last)) {
      event.preventDefault()
      const target = (event.shiftKey ? last : first) ?? panel.value
      target.focus()
    }
  }

  function restoreFocus() {
    // 连续打开其他弹窗时，退场不能抢走新窗口已取得的焦点
    const active = document.activeElement
    const focusStayedInModal = active === document.body || active === document.documentElement || panel.value?.contains(active)
    const target = releaseModalFocus(panel.value, previouslyFocused)
    previouslyFocused = []
    if (focusStayedInModal)
      target?.focus()
  }

  onBeforeUnmount(restoreFocus)
  return {
    rememberFocus,
    focusInitial,
    handleKeydown,
    restoreFocus,
  }
}
