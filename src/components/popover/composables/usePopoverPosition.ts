import type { CSSProperties, Ref } from 'vue'
import type { PopoverPlacement, PopoverSide } from '../types'
import { whenever } from '@vueuse/core'
import { clamp } from 'es-toolkit'
import { computed, nextTick, shallowRef, useId, watch } from 'vue'
import { fitFloatingPanel, supportsAnchorPosition, useFloatingPositionUpdates, viewportPadding } from '../../../shared/floating-position'

interface PopoverPoint {
  left: number
  top: number
}

interface PopoverPosition {
  placement: PopoverPlacement
  point: PopoverPoint
}

export function usePopoverPosition(
  props: Readonly<{ placement: PopoverPlacement, offset: number, showArrow: boolean, referenceElement: HTMLElement | null }>,
  open: Ref<boolean>,
  rootRef: Ref<HTMLElement | null>,
  popoverRef: Ref<HTMLElement | null>,
) {
  const popoverStyle = shallowRef<CSSProperties>({})
  const popoverArrowStyle = shallowRef<CSSProperties>({})
  const popoverPlacement = shallowRef<PopoverPlacement>(props.placement)
  const arrowEdge = computed(() => popoverArrowEdge(popoverPlacement.value))
  const referenceElement = computed(() => props.referenceElement ?? rootRef.value)
  const anchorName = `--z-popover-${useId()}`

  watch(referenceElement, (element, _, onCleanup) => {
    if (!supportsAnchorPosition || !element)
      return

    // 外部锚点可能已被其他浮层使用，保留原有名称并在切换或卸载时移除自己的名称
    const original = element.style.getPropertyValue('anchor-name')
    const priority = element.style.getPropertyPriority('anchor-name')
    const existing = getComputedStyle(element).getPropertyValue('anchor-name').trim()
    const previous = existing === 'none' ? '' : existing
    element.style.setProperty('anchor-name', previous ? `${previous}, ${anchorName}` : anchorName, priority)
    onCleanup(() => {
      const names = element.style.getPropertyValue('anchor-name').split(',').map(name => name.trim())
      const remaining = names.filter(name => name !== anchorName).join(', ')
      element.style.setProperty('anchor-name', remaining === previous ? original : remaining, priority)
    })
  }, { flush: 'post' })

  function updatePopoverPosition() {
    if (!open.value || !referenceElement.value)
      return

    const triggerRect = referenceElement.value.getBoundingClientRect()
    const panelRect = popoverRef.value?.getBoundingClientRect()
    const panelWidth = panelRect?.width ?? 0
    const panelHeight = panelRect?.height ?? 0
    const position = choosePopoverPosition({
      placement: props.placement,
      triggerRect,
      panelWidth,
      panelHeight,
      offset: props.offset,
      showArrow: props.showArrow,
      viewportPadding,
    })
    popoverPlacement.value = position.placement
    const { left, top, style } = fitFloatingPanel(triggerRect, anchorName, { ...position.point, width: panelWidth, height: panelHeight })
    popoverStyle.value = style
    popoverArrowStyle.value = popoverArrowPosition({
      placement: position.placement,
      triggerRect,
      panelWidth,
      panelHeight,
      left,
      top,
    })
  }

  whenever(open, async () => {
    await nextTick()
    updatePopoverPosition()
  })
  watch(
    [() => props.placement, () => props.offset, () => props.showArrow, referenceElement],
    async () => {
      if (!open.value)
        return
      await nextTick()
      updatePopoverPosition()
    },
  )

  useFloatingPositionUpdates(open, referenceElement, popoverRef, updatePopoverPosition)

  return { popoverStyle, popoverArrowStyle, popoverPlacement, arrowEdge, updatePopoverPosition }
}

function popoverArrowEdge(placement: PopoverPlacement): PopoverSide {
  const placementSide = placement.split('-')[0] as PopoverSide
  const oppositeSide: Record<PopoverSide, PopoverSide> = {
    top: 'bottom',
    right: 'left',
    bottom: 'top',
    left: 'right',
  }

  return oppositeSide[placementSide]
}

function choosePopoverPosition(options: {
  placement: PopoverPlacement
  triggerRect: DOMRect
  panelWidth: number
  panelHeight: number
  offset: number
  showArrow: boolean
  viewportPadding: number
}): PopoverPosition {
  const placements = placementCandidates(options.placement)

  for (const placement of placements) {
    const point = popoverPoint(placement, options)
    if (isPointInViewport(point, options)) {
      return { placement, point }
    }
  }

  return {
    placement: options.placement,
    point: popoverPoint(options.placement, options),
  }
}

function placementCandidates(placement: PopoverPlacement): PopoverPlacement[] {
  const all: PopoverPlacement[] = [
    'bottom-end',
    'bottom-start',
    'bottom',
    'top-end',
    'top-start',
    'top',
    'right',
    'left',
  ]
  const opposite: Record<PopoverPlacement, PopoverPlacement> = {
    'top': 'bottom',
    'top-start': 'bottom-start',
    'top-end': 'bottom-end',
    'right': 'left',
    'bottom': 'top',
    'bottom-start': 'top-start',
    'bottom-end': 'top-end',
    'left': 'right',
  }

  return [
    placement,
    opposite[placement],
    ...all.filter(item => item !== placement && item !== opposite[placement]),
  ]
}

function popoverPoint(
  placement: PopoverPlacement,
  options: {
    triggerRect: DOMRect
    panelWidth: number
    panelHeight: number
    offset: number
    showArrow: boolean
  },
): PopoverPoint {
  const { triggerRect, panelWidth, panelHeight, offset } = options
  const centerLeft = triggerRect.left + triggerRect.width / 2 - panelWidth / 2
  const centerTop = triggerRect.top + triggerRect.height / 2 - panelHeight / 2

  const points: Record<PopoverPlacement, PopoverPoint> = {
    'top': { left: centerLeft, top: triggerRect.top - panelHeight - offset },
    'top-start': { left: triggerRect.left, top: triggerRect.top - panelHeight - offset },
    'top-end': {
      left: triggerRect.right - panelWidth,
      top: triggerRect.top - panelHeight - offset,
    },
    'right': { left: triggerRect.right + offset, top: centerTop },
    'bottom': { left: centerLeft, top: triggerRect.bottom + offset },
    'bottom-start': { left: triggerRect.left, top: triggerRect.bottom + offset },
    'bottom-end': { left: triggerRect.right - panelWidth, top: triggerRect.bottom + offset },
    'left': { left: triggerRect.left - panelWidth - offset, top: centerTop },
  }

  const point = points[placement]
  if (options.showArrow && placement.includes('-')) {
    // 起止边对齐时，先平移面板给圆角留出空间，再判断这个位置是否放得下。
    const triggerCenter = triggerRect.left + triggerRect.width / 2
    point.left = triggerCenter - fitArrowCenter(triggerCenter - point.left, panelWidth)
  }
  return point
}

function isPointInViewport(
  point: PopoverPoint,
  options: {
    panelWidth: number
    panelHeight: number
    viewportPadding: number
  },
) {
  const { panelWidth, panelHeight, viewportPadding } = options

  return (
    point.left >= viewportPadding
    && point.top >= viewportPadding
    && point.left + panelWidth <= window.innerWidth - viewportPadding
    && point.top + panelHeight <= window.innerHeight - viewportPadding
  )
}

const arrowHalf = 4

function fitArrowCenter(center: number, edgeLength: number) {
  const inset = Math.min(12 + arrowHalf, edgeLength / 2)
  return clamp(center, inset, edgeLength - inset)
}

function popoverArrowPosition(options: {
  placement: PopoverPlacement
  triggerRect: DOMRect
  panelWidth: number
  panelHeight: number
  left: number
  top: number
}): CSSProperties {
  const { placement, triggerRect, panelWidth, panelHeight, left, top } = options
  const side = placement.split('-')[0]
  const centerX = triggerRect.left + triggerRect.width / 2 - left
  const centerY = triggerRect.top + triggerRect.height / 2 - top

  if (side === 'top' || side === 'bottom') {
    const arrowLeft = fitArrowCenter(centerX, panelWidth) - arrowHalf

    return {
      left: `${arrowLeft}px`,
      top: side === 'bottom' ? `${-arrowHalf}px` : `${panelHeight - arrowHalf}px`,
    }
  }

  const arrowTop = fitArrowCenter(centerY, panelHeight) - arrowHalf

  return {
    left: side === 'right' ? `${-arrowHalf}px` : `${panelWidth - arrowHalf}px`,
    top: `${arrowTop}px`,
  }
}
