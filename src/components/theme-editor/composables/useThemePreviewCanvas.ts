import type { Ref, ShallowRef } from 'vue'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { computed, nextTick, onMounted, readonly, shallowRef, watch } from 'vue'

interface ThemePreviewCanvasOptions {
  viewport: ShallowRef<HTMLElement | null>
  boardWidth: Readonly<Ref<number>>
  boardHeight: Readonly<Ref<number>>
}

const minimumScale = 0.1
const maximumScale = 1.5
const zoomStep = 0.1
const viewportPadding = 32

export function useThemePreviewCanvas(options: ThemePreviewCanvasOptions) {
  const scale = shallowRef(1)
  const x = shallowRef(0)
  const y = shallowRef(0)
  const ready = shallowRef(false)
  const fitted = shallowRef(true)
  const dragging = shallowRef(false)
  let pointer: { id: number, x: number, y: number } | undefined

  const scalePercent = computed(() => Math.round(scale.value * 100))
  const canZoomOut = computed(() => scale.value > minimumScale)
  const canZoomIn = computed(() => scale.value < maximumScale)

  function clampScale(value: number) {
    const clamped = Math.min(maximumScale, Math.max(minimumScale, value))
    return Math.round(clamped * 100) / 100
  }

  function viewportCenter() {
    const rect = options.viewport.value?.getBoundingClientRect()
    return {
      x: (rect?.width ?? 0) / 2,
      y: (rect?.height ?? 0) / 2,
    }
  }

  function setScale(nextScale: number, anchor = viewportCenter()) {
    const normalizedScale = clampScale(nextScale)
    if (normalizedScale === scale.value)
      return

    const previousScale = scale.value
    const boardX = (anchor.x - x.value) / previousScale
    const boardY = (anchor.y - y.value) / previousScale

    scale.value = normalizedScale
    x.value = Math.round(anchor.x - boardX * normalizedScale)
    y.value = Math.round(anchor.y - boardY * normalizedScale)
    fitted.value = false
  }

  function zoomIn() {
    setScale(scale.value + zoomStep)
  }

  function zoomOut() {
    setScale(scale.value - zoomStep)
  }

  function resetScale() {
    setScale(1)
  }

  function fitToViewport() {
    const viewport = options.viewport.value
    if (!viewport)
      return

    const rect = viewport.getBoundingClientRect()
    if (!rect.width || !rect.height)
      return

    const horizontalPadding = Math.min(viewportPadding, rect.width * 0.04)
    const availableWidth = rect.width - horizontalPadding * 2
    const availableHeight = Math.max(0, rect.height - viewportPadding * 2)
    const rawScale = Math.min(
      availableWidth / options.boardWidth.value,
      availableHeight / options.boardHeight.value,
    )
    const nextScale = clampScale(Math.floor(rawScale * 100) / 100)

    scale.value = nextScale
    x.value = Math.round((rect.width - options.boardWidth.value * nextScale) / 2)
    y.value = Math.round((rect.height - options.boardHeight.value * nextScale) / 2)
    fitted.value = true
  }

  function handleWheel(event: WheelEvent) {
    event.preventDefault()
    const viewport = options.viewport.value
    if (!viewport)
      return

    const rect = viewport.getBoundingClientRect()
    const direction = event.deltaY > 0
      ? -1
      : 1
    setScale(
      scale.value + direction * zoomStep,
      { x: event.clientX - rect.left, y: event.clientY - rect.top },
    )
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      zoomIn()
      return
    }
    if (event.key === '-') {
      event.preventDefault()
      zoomOut()
      return
    }
    if (event.key === '0') {
      event.preventDefault()
      fitToViewport()
    }
  }

  function startDrag(event: PointerEvent) {
    if (pointer || !event.isPrimary || event.button !== 0)
      return
    options.viewport.value?.setPointerCapture(event.pointerId)
    pointer = {
      id: event.pointerId,
      x: Math.round(event.clientX),
      y: Math.round(event.clientY),
    }
    dragging.value = true
  }

  function moveDrag(event: PointerEvent) {
    if (!pointer || pointer.id !== event.pointerId)
      return

    const nextX = Math.round(event.clientX)
    const nextY = Math.round(event.clientY)
    if (nextX === pointer.x && nextY === pointer.y)
      return
    fitted.value = false
    x.value += nextX - pointer.x
    y.value += nextY - pointer.y
    pointer.x = nextX
    pointer.y = nextY
  }

  function endDrag(event: PointerEvent) {
    if (pointer?.id === event.pointerId) {
      pointer = undefined
      dragging.value = false
    }
  }

  useEventListener(options.viewport, 'pointerdown', startDrag)
  useEventListener(options.viewport, 'pointermove', moveDrag)
  useEventListener(options.viewport, ['pointerup', 'pointercancel', 'lostpointercapture'], endDrag)
  useEventListener(options.viewport, 'wheel', handleWheel, { passive: false })
  useEventListener(options.viewport, 'keydown', handleKeydown)
  useEventListener(options.viewport, 'dblclick', fitToViewport)

  watch([options.boardWidth, options.boardHeight], () => fitToViewport(), { flush: 'post' })

  useResizeObserver(options.viewport, () => {
    if (ready.value && fitted.value)
      fitToViewport()
  })

  onMounted(async () => {
    await nextTick()
    fitToViewport()
    ready.value = true
  })

  return {
    x: readonly(x),
    y: readonly(y),
    canZoomIn,
    canZoomOut,
    dragging,
    fitToViewport,
    resetScale,
    scale: readonly(scale),
    scalePercent,
    zoomIn,
    zoomOut,
  }
}
