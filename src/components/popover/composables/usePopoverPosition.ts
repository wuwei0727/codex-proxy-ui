import type { CSSProperties, Ref } from 'vue'
import type { PopoverPlacement, PopoverReference, PopoverSide } from '../types'
import { computed, shallowRef, useId, watch } from 'vue'
import { useFloatingPositionUpdates } from '../../../shared/composables/useFloatingPositionUpdates'
import { fitFloatingPanel, supportsAnchorPosition, viewportPadding } from '../../../shared/utils/floatingPosition'
import { choosePopoverPosition, popoverArrowPosition } from '../../../shared/utils/popoverPosition'

export function usePopoverPosition(
  props: Readonly<{ placement: PopoverPlacement, fallbackPlacements?: PopoverPlacement[], offset: number, showArrow: boolean }>,
  open: Ref<boolean>,
  reference: Ref<PopoverReference | null>,
  popoverRef: Ref<HTMLElement | null>,
) {
  const popoverStyle = shallowRef<CSSProperties>({})
  const popoverArrowStyle = shallowRef<CSSProperties>({})
  const popoverPlacement = shallowRef<PopoverPlacement>(props.placement)
  const arrowEdge = computed(() => popoverArrowEdge(popoverPlacement.value))
  const referenceElement = computed(() => typeof HTMLElement !== 'undefined' && reference.value instanceof HTMLElement
    ? reference.value
    : null)
  const anchorName = `--z-popover-${useId()}`

  watch(referenceElement, (element, _, onCleanup) => {
    if (!supportsAnchorPosition || !element)
      return

    // 外部锚点可能已被其他浮层使用，保留原有名称并在切换或卸载时移除自己的名称
    const original = element.style.getPropertyValue('anchor-name')
    const priority = element.style.getPropertyPriority('anchor-name')
    const existing = getComputedStyle(element).getPropertyValue('anchor-name').trim()
    const previous = existing === 'none'
      ? ''
      : existing
    element.style.setProperty('anchor-name', previous
      ? `${previous}, ${anchorName}`
      : anchorName, priority)
    onCleanup(() => {
      const names = element.style.getPropertyValue('anchor-name').split(',').map(name => name.trim())
      const remaining = names.filter(name => name !== anchorName).join(', ')
      element.style.setProperty('anchor-name', remaining === previous
        ? original
        : remaining, priority)
    })
  }, { flush: 'post', immediate: true })

  function updatePopoverPosition() {
    if (!open.value || !reference.value || !popoverRef.value)
      return

    const triggerRect = reference.value.getBoundingClientRect()
    const { width: panelWidth, height: panelHeight } = popoverRef.value.getBoundingClientRect()
    const position = choosePopoverPosition({
      placement: props.placement,
      fallbackPlacements: props.fallbackPlacements,
      triggerRect,
      panelWidth,
      panelHeight,
      offset: props.offset,
      showArrow: props.showArrow,
      viewportPadding,
    })
    popoverPlacement.value = position.placement
    const { left, top, style } = fitFloatingPanel(triggerRect, anchorName, { ...position.point, width: panelWidth, height: panelHeight })
    // 虚拟坐标没有可引用的 CSS 锚点，直接使用视口内的修正位置。
    popoverStyle.value = referenceElement.value
      ? style
      : { maxWidth: style.maxWidth, left: `${left}px`, top: `${top}px` }
    popoverArrowStyle.value = popoverArrowPosition({
      placement: position.placement,
      triggerRect,
      panelWidth,
      panelHeight,
      left,
      top,
    })
  }

  watch(
    [
      open,
      popoverRef,
      () => props.placement,
      () => props.fallbackPlacements,
      () => props.offset,
      () => props.showArrow,
      reference,
    ],
    updatePopoverPosition,
    { flush: 'post' },
  )

  useFloatingPositionUpdates(open, referenceElement, popoverRef, updatePopoverPosition)

  return {
    popoverStyle,
    popoverArrowStyle,
    popoverPlacement,
    arrowEdge,
    updatePopoverPosition,
    referenceElement,
  }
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
