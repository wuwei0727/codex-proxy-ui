import type { Ref } from 'vue'
import { transition, usePreferredReducedMotion } from '@vueuse/core'
import { computed, nextTick, shallowRef, watch } from 'vue'

interface Layout {
  left: number
  top: number
  hole?: DOMRect
}

function collapsed(rect: DOMRect) {
  return new DOMRect(rect.x + rect.width / 2, rect.y + rect.height / 2, 0, 0)
}

export function useTourMotion(open: Readonly<Ref<boolean>>, current: Readonly<Ref<number>>) {
  const motion = usePreferredReducedMotion()
  const layout = shallowRef<Layout>()
  const origin = shallowRef<Layout>()
  const progress = shallowRef(1)
  const moving = computed(() => progress.value < 1)
  const frame = computed(() => {
    const from = origin.value
    const to = layout.value
    if (!from || !to || !moving.value)
      return to
    const mix = (a: number, b: number) => a + (b - a) * progress.value
    const a = from.hole ?? (to.hole && collapsed(to.hole))
    const b = to.hole ?? (from.hole && collapsed(from.hole))
    return {
      left: mix(from.left, to.left),
      top: mix(from.top, to.top),
      hole: a && b
        ? new DOMRect(mix(a.x, b.x), mix(a.y, b.y), mix(a.width, b.width), mix(a.height, b.height))
        : undefined,
    }
  })

  // 只有切步才插值。滚动和缩放直接跟随真实坐标，连续切步从正在显示的这一帧接续。
  watch([current, open, motion], async ([index, visible, preference], [previous, wasOpen], onCleanup) => {
    const start = frame.value
    if (!visible || !wasOpen || previous === index || preference === 'reduce' || !start) {
      progress.value = 1
      return
    }
    let cancelled = false
    onCleanup(() => {
      cancelled = true
    })
    origin.value = start
    progress.value = 0
    await nextTick()
    if (!cancelled) {
      await transition(progress, 0, 1, {
        duration: 200,
        easing: [0.2, 0, 0, 1],
        abort: () => cancelled,
      })
    }
  })
  return { layout, frame, moving }
}
