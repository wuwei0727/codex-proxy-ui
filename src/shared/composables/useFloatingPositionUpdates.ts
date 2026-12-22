import type { Ref } from 'vue'
import { watch } from 'vue'

// 同一视口共用一组监听和尺寸观察器。只有同时展示的浮层需要各自登记位置更新。
const active = new Map<() => void, Element[]>()
let observer: ResizeObserver | undefined

function updateViewport() {
  for (const update of active.keys())
    update()
}

function updateElements(entries: ResizeObserverEntry[]) {
  for (const [update, elements] of active) {
    if (entries.some(entry => elements.includes(entry.target)))
      update()
  }
}

export function useFloatingPositionUpdates(
  open: Ref<boolean>,
  anchor: Ref<HTMLElement | null>,
  panel: Ref<HTMLElement | null>,
  update: () => void,
  ...extra: Ref<HTMLElement | null>[]
) {
  watch(() => open.value && panel.value
    ? [
        panel.value,
        anchor.value,
        ...extra.map(element => element.value),
      ]
    : null, (targets, _, onCleanup) => {
    if (!targets || typeof window === 'undefined')
      return
    if (!active.size) {
      window.addEventListener('resize', updateViewport)
      window.addEventListener('scroll', updateViewport, { capture: true, passive: true })
      if (typeof ResizeObserver !== 'undefined')
        observer ??= new ResizeObserver(updateElements)
    }
    const elements = targets.filter(element => element !== null)
    active.set(update, elements)
    for (const element of elements)
      observer?.observe(element)

    onCleanup(() => {
      active.delete(update)
      if (!active.size) {
        window.removeEventListener('resize', updateViewport)
        window.removeEventListener('scroll', updateViewport, true)
        observer?.disconnect()
        return
      }
      // 同一锚点可能同时挂着提示和操作面板。
      const remaining = new Set([
        ...active.values(),
      ].flat())
      for (const element of elements) {
        if (!remaining.has(element))
          observer?.unobserve(element)
      }
    })
  }, { immediate: true, flush: 'post' })
}
