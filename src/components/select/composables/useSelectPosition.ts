import type { CSSProperties, Ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { ref, shallowRef } from 'vue'
import { useFloatingPositionUpdates } from '../../../shared/composables/useFloatingPositionUpdates'
import { fitFloatingPanel, supportsAnchorPosition, viewportPadding } from '../../../shared/utils/floatingPosition'

export interface SelectPositionElements {
  headerRef: Ref<HTMLElement | null>
  footerRef: Ref<HTMLElement | null>
  controlRef: Ref<HTMLElement | null>
  listboxRef: Ref<HTMLElement | null>
}

export function useSelectPosition(open: Ref<boolean>, selectId: string, elements: SelectPositionElements) {
  const { controlRef, listboxRef, headerRef, footerRef } = elements
  const popoverStyle = shallowRef<CSSProperties>({})
  const popoverMaxHeight = ref('244px')
  const popoverPlacement = ref<'top' | 'bottom'>('bottom')

  function updatePopoverPosition() {
    if (!open.value || !controlRef.value || !listboxRef.value)
      return

    const rect = controlRef.value.getBoundingClientRect()
    const gap = 6
    const fixedHeight = (headerRef.value?.offsetHeight ?? 0) + (footerRef.value?.offsetHeight ?? 0)
    const menuHeight = Math.min(listboxRef.value.scrollHeight, 244) + fixedHeight
    const belowSpace = window.innerHeight - rect.bottom - gap - viewportPadding
    const aboveSpace = rect.top - gap - viewportPadding
    const placeAbove = belowSpace < menuHeight && aboveSpace > belowSpace
    const availableHeight = Math.max(placeAbove ? aboveSpace : belowSpace, 0)
    const maxHeight = Math.min(menuHeight, availableHeight)
    const { style } = fitFloatingPanel(rect, `--${selectId}`, {
      left: rect.left,
      top: placeAbove
        ? rect.top - maxHeight - gap
        : rect.bottom + gap,
      width: rect.width,
      height: maxHeight,
    })
    popoverPlacement.value = placeAbove ? 'top' : 'bottom'
    popoverMaxHeight.value = `${Math.max(0, maxHeight - fixedHeight)}px`
    popoverStyle.value = {
      ...style,
      width: supportsAnchorPosition
        ? `anchor-size(width, ${rect.width}px)`
        : `${rect.width}px`,
    }
  }

  useFloatingPositionUpdates(open, controlRef, listboxRef, updatePopoverPosition)
  useResizeObserver([headerRef, footerRef], updatePopoverPosition)

  return {
    popoverStyle,
    popoverMaxHeight,
    popoverPlacement,
    updatePopoverPosition,
  }
}
