import type { Ref } from 'vue'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { computed, watch } from 'vue'

export function useFloatingPositionUpdates(
  open: Ref<boolean>,
  anchor: Ref<HTMLElement | null>,
  panel: Ref<HTMLElement | null>,
  update: () => void,
  ...extra: Ref<HTMLElement | null>[]
) {
  const viewport = computed(() => open.value && typeof window !== 'undefined'
    ? window
    : null)
  useEventListener(viewport, 'resize', update)
  useEventListener(viewport, 'scroll', update, { capture: true, passive: true })
  watch(open, (visible, _, onCleanup) => {
    if (visible)
      onCleanup(useResizeObserver([anchor, panel, ...extra], update).stop)
  }, { immediate: true })
}
