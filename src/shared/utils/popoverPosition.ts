import type { CSSProperties } from 'vue'
import type { PopoverPlacement } from '../../components/popover/types'
import { clamp } from 'es-toolkit'

interface PopoverPoint {
  left: number
  top: number
}

interface PopoverPosition {
  placement: PopoverPlacement
  point: PopoverPoint
}

export function choosePopoverPosition(options: {
  placement: PopoverPlacement
  fallbackPlacements?: PopoverPlacement[]
  triggerRect: DOMRect
  panelWidth: number
  panelHeight: number
  offset: number
  showArrow: boolean
  viewportPadding: number
}): PopoverPosition {
  const placements = options.fallbackPlacements
    ? [options.placement, ...options.fallbackPlacements]
    : placementCandidates(options.placement)

  for (const placement of placements) {
    const point = popoverPoint(placement, options)
    if (isPointInViewport(point, options)) {
      return { placement, point }
    }
  }

  // 窄屏可能没有一个对齐点能完整放下浮层。优先保证主轴不挡住触发器，横向或纵向偏移由视口裁正。
  for (const placement of placements) {
    const point = popoverPoint(placement, options)
    const fits = placement.startsWith('top') || placement.startsWith('bottom')
      ? point.top >= options.viewportPadding && point.top + options.panelHeight <= window.innerHeight - options.viewportPadding
      : point.left >= options.viewportPadding && point.left + options.panelWidth <= window.innerWidth - options.viewportPadding
    if (fits)
      return { placement, point }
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
    'right-start': 'left-start',
    'right-end': 'left-end',
    'left-start': 'right-start',
    'left-end': 'right-end',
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
    'right-start': { left: triggerRect.right + offset, top: triggerRect.top },
    'right-end': { left: triggerRect.right + offset, top: triggerRect.bottom - panelHeight },
    'left-start': { left: triggerRect.left - panelWidth - offset, top: triggerRect.top },
    'left-end': { left: triggerRect.left - panelWidth - offset, top: triggerRect.bottom - panelHeight },
    'bottom': { left: centerLeft, top: triggerRect.bottom + offset },
    'bottom-start': { left: triggerRect.left, top: triggerRect.bottom + offset },
    'bottom-end': { left: triggerRect.right - panelWidth, top: triggerRect.bottom + offset },
    'left': { left: triggerRect.left - panelWidth - offset, top: centerTop },
  }

  const point = points[placement]
  if (options.showArrow && placement.includes('-')) {
    // 起止边对齐时，先平移面板给圆角留出空间，再判断这个位置是否放得下。
    if (placement.startsWith('left') || placement.startsWith('right')) {
      const center = triggerRect.top + triggerRect.height / 2
      point.top = center - fitArrowCenter(center - point.top, panelHeight)
    }
    else {
      const center = triggerRect.left + triggerRect.width / 2
      point.left = center - fitArrowCenter(center - point.left, panelWidth)
    }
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

export function popoverArrowPosition(options: {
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
      top: side === 'bottom'
        ? `${-arrowHalf}px`
        : `${panelHeight - arrowHalf}px`,
    }
  }

  const arrowTop = fitArrowCenter(centerY, panelHeight) - arrowHalf

  return {
    left: side === 'right'
      ? `${-arrowHalf}px`
      : `${panelWidth - arrowHalf}px`,
    top: `${arrowTop}px`,
  }
}
