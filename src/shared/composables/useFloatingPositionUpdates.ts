import type { Ref } from 'vue'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { computed } from 'vue'

export function useFloatingPositionUpdates(
  open: Ref<boolean>,
  anchor: Ref<HTMLElement | null>,
  panel: Ref<HTMLElement | null>,
  update: () => void,
) {
  const viewport = computed(() => open.value && typeof window !== 'undefined'
    ? window
    : null)
  useEventListener(viewport, 'resize', update)
  useEventListener(viewport, 'scroll', update, { capture: true, passive: true })
  useResizeObserver([anchor, panel], update)
}
