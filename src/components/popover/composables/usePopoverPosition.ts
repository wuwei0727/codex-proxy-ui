import type { CSSProperties, Ref } from 'vue'
import type { PopoverOwner } from '../context'
import type { PopoverPlacement, PopoverSide } from '../types'
import { computed, shallowRef, watch } from 'vue'
import { useFloatingPositionUpdates } from '../../../shared/composables/useFloatingPositionUpdates'
import { fitFloatingPanel, supportsAnchorPosition, viewportPadding } from '../../../shared/utils/floatingPosition'
import { choosePopoverPosition, popoverArrowPosition } from '../../../shared/utils/popoverPosition'
import { registerPopoverAnchor } from '../utils/popoverAnchor'

let sequence = 0

export function usePopoverPosition(
  owner: Readonly<Ref<PopoverOwner | undefined>>,
  popoverRef: Readonly<Ref<HTMLElement | null>>,
) {
  const name = `--z-popover-${++sequence}`
  const placement = shallowRef<PopoverPlacement>(owner.value?.options.placement ?? 'bottom')
  const style = shallowRef<CSSProperties>()
  const arrowStyle = shallowRef<CSSProperties>()
  const arrowEdge = computed(() => popoverArrowEdge(placement.value))
  const open = computed(() => !!owner.value?.open)
  const referenceElement = computed(() => {
    const reference = owner.value?.reference
    return typeof HTMLElement !== 'undefined' && reference instanceof HTMLElement
      ? reference
      : null
  })

  // 逐行读写 anchor-name 会让表格反复布局，只为打开的浮层登记锚点。
  watch(() => open.value ? referenceElement.value : null, (element, _, onCleanup) => {
    if (supportsAnchorPosition && element)
      onCleanup(registerPopoverAnchor(element, name))
  }, { flush: 'post', immediate: true })

  function updatePopoverPosition() {
    const current = owner.value
    if (!current?.open || !current.reference || !popoverRef.value)
      return

    const props = current.options
    const triggerRect = current.reference.getBoundingClientRect()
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
    placement.value = position.placement
    const { left, top, style: panelStyle } = fitFloatingPanel(triggerRect, name, { ...position.point, width: panelWidth, height: panelHeight })
    // 虚拟坐标没有可引用的 CSS 锚点，直接使用视口内的修正位置。
    style.value = referenceElement.value
      ? panelStyle
      : { maxWidth: panelStyle.maxWidth, left: `${left}px`, top: `${top}px` }
    arrowStyle.value = popoverArrowPosition({
      placement: position.placement,
      triggerRect,
      panelWidth,
      panelHeight,
      left,
      top,
    })
  }

  watch(() => {
    const current = owner.value
    if (!current?.open)
      return null
    const props = current.options
    return [
      current.reference,
      popoverRef.value,
      props.placement,
      props.fallbackPlacements,
      props.offset,
      props.showArrow,
    ]
  }, updatePopoverPosition, { flush: 'post' })

  useFloatingPositionUpdates(open, referenceElement, popoverRef, updatePopoverPosition)
  return {
    placement,
    style,
    arrowStyle,
    arrowEdge,
    updatePopoverPosition,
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
