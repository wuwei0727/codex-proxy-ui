import type { Ref } from 'vue'
import { watch } from 'vue'

const control = 'button, a[href], input, select, textarea, [tabindex], [contenteditable]'

export function usePopoverAria(
  trigger: Ref<HTMLElement | null>,
  panelId: string,
  visible: Ref<boolean>,
  role: () => 'dialog' | 'tooltip' | undefined,
  virtual: () => boolean,
) {
  watch([trigger, visible, role, virtual], ([element, open, type, external], _, onCleanup) => {
    if (!element || !type || (!open && type === 'tooltip'))
      return

    // 标签等包装元素可能包含实际接收焦点的表单控件，外部锚点则由调用方直接指定。
    const target = external
      ? element
      : element.querySelector(control) ?? element.firstElementChild ?? element
    if (type === 'dialog') {
      const attrs = {
        'aria-haspopup': 'dialog',
        'aria-expanded': String(open),
        'aria-controls': panelId,
      }
      for (const [name, value] of Object.entries(attrs)) {
        if (target.hasAttribute(name) || (!open && name === 'aria-controls'))
          continue
        target.setAttribute(name, value)
        onCleanup(() => {
          if (target.getAttribute(name) === value)
            target.removeAttribute(name)
        })
      }
      return
    }

    const descriptions = () => target.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []
    const ids = descriptions()
    if (ids.includes(panelId))
      return

    target.setAttribute('aria-describedby', [...ids, panelId].join(' '))
    onCleanup(() => {
      const remaining = descriptions().filter(id => id !== panelId)
      if (remaining.length)
        target.setAttribute('aria-describedby', remaining.join(' '))
      else
        target.removeAttribute('aria-describedby')
    })
  }, { flush: 'post', immediate: true })
}
