<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ComponentClass } from '../../shared/types'
import type { PopoverArrowSurfaceClass, PopoverExpose, PopoverPlacement, PopoverReference, PopoverTrigger } from './types'
import { onClickOutside, useEventListener } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useAttrs, useId, watch } from 'vue'
import { useEscapeLayer } from '../../shared/composables/useEscapeLayer'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useZIndex } from '../../shared/composables/useZIndex'
import { usePopoverAria } from './composables/usePopoverAria'
import { usePopoverPosition } from './composables/usePopoverPosition'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    placement?: PopoverPlacement
    popperClass?: ComponentClass
    trigger?: PopoverTrigger
    offset?: number
    disabled?: boolean
    showArrow?: boolean
    showAfter?: number
    hideAfter?: number
    enterable?: boolean
    referenceElement?: HTMLElement | null
    persistent?: boolean
    virtualTriggering?: boolean
    virtualRef?: PopoverReference | null
    role?: 'tooltip' | 'dialog'
    animatePosition?: boolean
    transition?: string
    teleported?: boolean
    appendTo?: string | HTMLElement
    zIndex?: number
    /** 箭头贴合不同内容边缘时使用的表面类；字符串表示所有边缘共用。 */
    arrowSurfaceClass?: PopoverArrowSurfaceClass
  }>(),
  {
    placement: 'bottom-end',
    trigger: 'click',
    offset: 6,
    disabled: false,
    showArrow: true,
    showAfter: 400,
    hideAfter: 200,
    enterable: true,
    referenceElement: null,
    animatePosition: false,
    transition: 'z-slide-fade',
    teleported: true,
    popperClass: undefined,
    appendTo: 'body',
  },
)
const emit = defineEmits<{ open: [], opened: [], close: [], closed: [] }>()
defineSlots<{ reference?: (props: { open: boolean, close: () => void, toggle: () => void, id: string }) => unknown, default: (props: { open: boolean, close: () => void, toggle: () => void }) => unknown }>()
const ns = useNamespace('popover')
const panelId = `z-popover-${useId()}`
let previouslyFocused: HTMLElement | null = null
const open = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const zIndex = useZIndex(() => open.value, () => props.zIndex)

const rootRef = ref<HTMLElement | null>(null)
const popoverRef = ref<HTMLElement | null>(null)
const reference = computed(() => props.virtualTriggering
  ? props.virtualRef ?? null
  : props.referenceElement ?? rootRef.value)
const { popoverStyle, popoverArrowStyle, popoverPlacement, arrowEdge, updatePopoverPosition, referenceElement } = usePopoverPosition(props, open, reference, popoverRef)
const triggerElement = computed(() => props.virtualTriggering ? referenceElement.value : rootRef.value)
const triggers = computed(() => typeof props.trigger === 'string'
  ? [props.trigger]
  : props.trigger)
usePopoverAria(triggerElement, panelId, open, () => props.role, () => props.virtualTriggering)
const hoverCloseTimer = shallowRef<number>()
const hoverOpenTimer = shallowRef<number>()
// v-show 负责动画。普通面板在退场结束后卸载，持久面板保留插槽状态。
const panelMounted = shallowRef(false)
const leavePosition = shallowRef<CSSProperties>()
const viewportTarget = computed(() => (open.value && typeof window !== 'undefined'
  ? window
  : null))
const tooltipScrollTarget = computed(() => props.role === 'tooltip' && (open.value || hoverOpenTimer.value !== undefined) && typeof window !== 'undefined'
  ? window
  : null)

const popoverClasses = computed(() => [
  ns.e('panel'),
  props.popperClass,
  ns.is('open', open.value),
  'fixed overflow-visible rounded-z-lg border-0 bg-z-bg-elevated font-sans text-left text-z leading-relaxed text-z-text shadow-z-popover',
  props.animatePosition
    ? 'transition-[left,top] duration-z-base ease-z-enter'
    : undefined,
])
const popoverArrowSurfaceClass = computed(() => {
  if (typeof props.arrowSurfaceClass === 'string')
    return props.arrowSurfaceClass

  return props.arrowSurfaceClass?.[arrowEdge.value] ?? 'bg-inherit'
})

async function openPopover() {
  if (props.disabled || open.value || !reference.value)
    return

  clearHoverOpenTimer()
  clearHoverCloseTimer()
  open.value = true
  await nextTick()
  updatePopoverPosition()
}

let touch = false
let pendingTap = false
function closePopover() {
  pendingTap = false
  clearHoverOpenTimer()
  clearHoverCloseTimer()
  open.value = false
}

function togglePopover() {
  if (open.value) {
    closePopover()
    return
  }

  void openPopover()
}

function clearHoverCloseTimer() {
  if (hoverCloseTimer.value === undefined) {
    return
  }

  window.clearTimeout(hoverCloseTimer.value)
  hoverCloseTimer.value = undefined
}

function clearHoverOpenTimer() {
  if (hoverOpenTimer.value === undefined) {
    return
  }

  window.clearTimeout(hoverOpenTimer.value)
  hoverOpenTimer.value = undefined
}

function handleHoverEnter(event: Event) {
  const focus = event.type === 'focusin' && triggers.value.includes('focus')
  if (props.disabled || (!focus && (!triggers.value.includes('hover') || touch))) {
    return
  }

  clearHoverCloseTimer()
  if (open.value)
    return
  // 延迟打开：鼠标稳定悬停一小段时间再展示，避免扫过表格时弹窗频繁闪烁。
  if (hoverOpenTimer.value === undefined) {
    hoverOpenTimer.value = window.setTimeout(() => {
      hoverOpenTimer.value = undefined
      void openPopover()
    }, props.showAfter)
  }
}

function handleHoverLeave(event: Event) {
  const focus = event.type === 'focusout' && triggers.value.includes('focus')
  if (!focus && (!triggers.value.includes('hover') || (touch && event.type === 'mouseleave'))) {
    return
  }

  clearHoverOpenTimer()
  clearHoverCloseTimer()
  hoverCloseTimer.value = window.setTimeout(closePopover, props.hideAfter)
}

function isPanelEvent(event: Event) {
  // 面板在事件传播途中关闭或重开时，ref 可能已指向新节点，原始路径仍可识别内部操作
  return event.composedPath().some(target => target instanceof HTMLElement && target.id === panelId)
}
onClickOutside(rootRef, (event) => {
  if (!isPanelEvent(event))
    closePopover()
}, {
  ignore: [popoverRef, triggerElement],
})
// 触屏轻点后浏览器还会派发兼容鼠标事件。只在 click 切换一次，滚动取消或业务按钮主动关闭时不再打开。
useEventListener(triggerElement, ['pointerenter', 'pointerdown'], (event) => {
  touch = event.pointerType === 'touch'
  pendingTap = touch && event.type === 'pointerdown'
  if (touch)
    clearHoverOpenTimer()
})
useEventListener(triggerElement, 'pointercancel', () => {
  pendingTap = false
})
useEventListener(triggerElement, 'click', (event) => {
  if (isPanelEvent(event))
    return
  if (!props.virtualTriggering && !props.disabled)
    event.stopPropagation()
  const tap = pendingTap && props.role === 'tooltip' && triggers.value.includes('hover')
  pendingTap = false
  if (tap || triggers.value.includes('click'))
    togglePopover()
})
useEventListener(triggerElement, 'contextmenu', (event) => {
  if (props.disabled || !triggers.value.includes('contextmenu') || isPanelEvent(event))
    return
  event.preventDefault()
  togglePopover()
})
useEventListener(triggerElement, 'mouseenter', handleHoverEnter)
useEventListener(triggerElement, 'focusin', (event) => {
  if (!open.value && event.target === previouslyFocused)
    return
  // 鼠标点击保留的焦点会在窗口激活时恢复，只有键盘焦点需要打开悬停提示
  if (triggers.value.includes('focus') || (event.target instanceof Element && event.target.matches(':focus-visible'))) {
    if (!pendingTap)
      touch = false
    handleHoverEnter(event)
  }
})
useEventListener(triggerElement, ['mouseleave', 'focusout'], handleHoverLeave)
watch([
  triggerElement,
  () => props.disabled,
  triggers,
], () => {
  clearHoverOpenTimer()
  clearHoverCloseTimer()
  touch = pendingTap = false
})
useEventListener(tooltipScrollTarget, 'scroll', (event) => {
  const reference = referenceElement.value
  // 滚动会让名称提示对应的图标离开裁剪区域，同时取消尚未显示的悬停提示
  if (reference && event.target instanceof Node && event.target.contains(reference))
    closePopover()
}, { capture: true, passive: true })
useEventListener(popoverRef, ['mouseenter', 'focusin'], (event) => {
  if (props.enterable || event.type === 'focusin')
    handleHoverEnter(event)
  else
    handleHoverLeave(event)
})
useEventListener(popoverRef, ['mouseleave', 'focusout'], handleHoverLeave)
const handleEscape = useEscapeLayer(() => open.value && !props.disabled, closePopover)
useEventListener(viewportTarget, 'keydown', handleEscape)
watch(open, (visible, previous) => {
  if (visible) {
    previouslyFocused = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    emit('open')
  }
  else if (previous) {
    emit('close')
    restoreFocus()
  }
}, { immediate: true })
function restoreFocus() {
  // 退场前归还面板内的焦点，让触发器连续保持激活态；点到其他控件时保留其焦点
  if (popoverRef.value?.contains(document.activeElement) && previouslyFocused?.isConnected)
    previouslyFocused.focus({ preventScroll: true })
  previouslyFocused = null
}
function prepareEnter() {
  leavePosition.value = undefined
  panelMounted.value = true
}
function freezeLeavePosition(element: Element) {
  if (!(element instanceof HTMLElement))
    return
  const rect = element.getBoundingClientRect()
  // 退场时外部锚点可能被清空或移除，冻结实际坐标后只做透明度过渡
  leavePosition.value = {
    positionAnchor: 'none',
    positionVisibility: 'always',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    translate: 'none',
    transform: 'none',
    transitionProperty: 'opacity',
  }
}
function finishLeave() {
  if (open.value)
    return
  panelMounted.value = false
  leavePosition.value = undefined
  emit('closed')
}
defineExpose<PopoverExpose>({
  open: openPopover,
  close: closePopover,
  focus: () => (props.virtualTriggering || props.referenceElement
    ? referenceElement.value
    : rootRef.value?.querySelector<HTMLElement>('button, [tabindex]'))?.focus(),
  updatePosition: updatePopoverPosition,
})
onBeforeUnmount(() => {
  clearHoverOpenTimer()
  clearHoverCloseTimer()
  restoreFocus()
})
</script>

<template>
  <div
    ref="rootRef"
    :class="[ns.b(), virtualTriggering ? 'contents' : 'relative inline-flex max-w-full overflow-visible']"
    :data-z-popover-trigger="virtualTriggering ? undefined : ''"
    v-bind="attrs"
    :aria-label="undefined"
  >
    <slot v-if="!virtualTriggering" :id="panelId" name="reference" :open="open" :close="closePopover" :toggle="togglePopover" />

    <Teleport :to="appendTo" :disabled="!teleported">
      <Transition
        :name="transition"
        appear
        persisted
        @before-enter="prepareEnter"
        @enter="persistent && updatePopoverPosition()"
        @after-enter="open && emit('opened')"
        @before-leave="freezeLeavePosition"
        @after-leave="finishLeave"
      >
        <div
          v-if="open || persistent || panelMounted"
          v-show="open"
          :id="panelId"
          ref="popoverRef"
          :inert="!open"
          :role="role"
          :aria-label="typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : undefined"
          data-z-overlay
          :data-z-placement="popoverPlacement"
          :class="popoverClasses"
          :style="[popoverStyle, { zIndex }, leavePosition]"
        >
          <span
            v-if="showArrow"
            class="pointer-events-none absolute size-2 rotate-45"
            :class="[
              ns.e('arrow'),
              popoverArrowSurfaceClass,
              props.animatePosition
                ? 'transition-[left,top] duration-z-base ease-z-enter'
                : undefined,
            ]"
            :style="popoverArrowStyle"
          />
          <slot :open="open" :close="closePopover" :toggle="togglePopover" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
@layer components {
  :where([data-z-popover-trigger]) {
    width: fit-content;
  }
}
</style>
