import type { ImageViewerAction, ImageViewerActionOptions, ImageViewerProps } from '../types'
import { clamp } from 'es-toolkit'
import { computed, shallowRef, watch } from 'vue'

type TransformProps = Required<Pick<ImageViewerProps, 'scale' | 'minScale' | 'maxScale' | 'zoomRate'>>

export function useImageTransform(props: TransformProps, rotate: (degrees: number) => void) {
  const scale = shallowRef(1)
  const degrees = shallowRef(0)
  const originalSize = shallowRef(false)
  const animated = shallowRef(true)
  const offset = shallowRef({ x: 0, y: 0 })
  let drag: { pointer: number, x: number, y: number } | undefined

  const minimum = computed(() => props.minScale > 0
    ? props.minScale
    : 0.2)
  const maximum = computed(() => Math.max(minimum.value, props.maxScale))
  const transform = computed(() => {
    const { x, y } = offset.value
    return `translate3d(${x}px, ${y}px, 0) rotate(${degrees.value}deg) scale(${scale.value})`
  })

  function reset() {
    drag = undefined
    offset.value = { x: 0, y: 0 }
    scale.value = clamp(props.scale, minimum.value, maximum.value)
    degrees.value = 0
    originalSize.value = false
    animated.value = true
  }
  watch([
    () => props.scale,
    minimum,
    maximum,
  ], reset, { immediate: true })

  function toggleMode() {
    const original = !originalSize.value
    reset()
    originalSize.value = original
  }

  function actions(action: ImageViewerAction, options: ImageViewerActionOptions = {}) {
    animated.value = options.enableTransition ?? true
    if (action === 'clockwise' || action === 'anticlockwise') {
      degrees.value += (action === 'clockwise'
        ? 1
        : -1) * (options.rotateDeg ?? 90)
      rotate(degrees.value)
      return
    }
    const rate = options.zoomRate ?? props.zoomRate
    if (rate <= 1)
      return
    const next = action === 'zoomIn'
      ? scale.value * rate
      : scale.value / rate
    scale.value = clamp(next, minimum.value, maximum.value)
  }

  function startDrag(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary)
      return
    const target = event.currentTarget as HTMLImageElement
    target.setPointerCapture(event.pointerId)
    drag = { pointer: event.pointerId, x: event.clientX - offset.value.x, y: event.clientY - offset.value.y }
    animated.value = false
  }

  function move(event: PointerEvent) {
    if (drag?.pointer !== event.pointerId)
      return
    offset.value = { x: event.clientX - drag.x, y: event.clientY - drag.y }
  }

  function endDrag() {
    drag = undefined
  }

  return {
    scale,
    minimum,
    maximum,
    originalSize,
    transform,
    animated,
    actions,
    reset,
    toggleMode,
    startDrag,
    move,
    endDrag,
  }
}
