import type { CSSProperties, Ref } from 'vue'
import type { PopoverPlacement } from '../../popover/types'
import type { TourProps, TourStepProps } from '../types'
import { computed, shallowRef, watch } from 'vue'
import { useFloatingPositionUpdates } from '../../../shared/composables/useFloatingPositionUpdates'
import { fitFloatingPanel, viewportPadding } from '../../../shared/utils/floatingPosition'
import { choosePopoverPosition, popoverArrowPosition } from '../../../shared/utils/popoverPosition'
import { maskPath, resolveTarget, targetRect } from '../utils/target'
import { useTourMotion } from './useTourMotion'

export function useTourPosition(
  props: Readonly<TourProps>,
  current: Readonly<Ref<number>>,
  step: Readonly<Ref<TourStepProps | undefined>>,
  panel: Readonly<Ref<HTMLElement | null>>,
) {
  const open = computed(() => Boolean(props.modelValue && panel.value && step.value))
  const target = computed(() => open.value
    ? resolveTarget(step.value?.target)
    : null)
  const mask = computed(() => step.value?.mask ?? props.mask)
  const arrow = computed(() => !!target.value && (step.value?.showArrow ?? props.showArrow ?? true))
  const placement = computed(() => step.value?.placement ?? props.placement ?? 'bottom')
  const side = shallowRef<PopoverPlacement>()
  const { layout, frame, moving } = useTourMotion(open, current)
  const path = computed(() => open.value
    ? maskPath(window.innerWidth, window.innerHeight, frame.value?.hole, props.gap?.radius)
    : '')
  const position = computed(() => frame.value && { left: `${frame.value.left}px`, top: `${frame.value.top}px` })
  const arrowStyle = shallowRef<CSSProperties>()

  function update() {
    if (!open.value || !panel.value)
      return
    const width = window.innerWidth
    const height = window.innerHeight
    const rect = target.value?.getBoundingClientRect()
    const gap = props.gap ?? {}
    const triggerRect = rect && mask.value
      ? targetRect(rect, gap)
      : rect
    const { offsetWidth: panelWidth, offsetHeight: panelHeight } = panel.value
    if (!triggerRect) {
      side.value = undefined
      layout.value = { left: (width - panelWidth) / 2, top: (height - panelHeight) / 2 }
      return
    }
    const dimensions = { triggerRect, panelWidth, panelHeight }
    const result = choosePopoverPosition({
      ...dimensions,
      placement: placement.value,
      offset: 10,
      showArrow: arrow.value,
      viewportPadding,
    })
    const { left, top } = fitFloatingPanel(triggerRect, '', { ...result.point, width: panelWidth, height: panelHeight })
    side.value = result.placement
    layout.value = {
      left,
      top,
      hole: mask.value ? triggerRect : undefined,
    }
    arrowStyle.value = popoverArrowPosition({
      ...dimensions,
      placement: result.placement,
      left,
      top,
    })
  }

  watch(target, (element) => {
    if (!element)
      return
    const { top, left, bottom, right } = element.getBoundingClientRect()
    if (top < 0 || left < 0 || right > window.innerWidth || bottom > window.innerHeight)
      element.scrollIntoView(step.value?.scrollIntoViewOptions ?? props.scrollIntoViewOptions ?? { block: 'center' })
  }, { flush: 'post' })
  watch([
    open,
    target,
    placement,
    mask,
    arrow,
    step,
  ], update, { flush: 'post' })
  watch(() => props.gap, update, { flush: 'post', deep: true })
  useFloatingPositionUpdates(open, target, panel, update)
  return {
    open,
    mask,
    path,
    side,
    position,
    arrow,
    arrowStyle,
    moving,
  }
}
