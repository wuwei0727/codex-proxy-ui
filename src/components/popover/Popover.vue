<script setup lang="ts">
import type { PopoverPanelOptions } from './context'
import type { PopoverExpose, PopoverReference, PopoverTrigger } from './types'
import { onClickOutside, useEventListener, useTimeoutFn } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useAttrs, useId, watch } from 'vue'
import { useEscapeLayer } from '../../shared/composables/useEscapeLayer'
import { onModalClose } from '../../shared/composables/useModal'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useZIndex } from '../../shared/composables/useZIndex'
import PopoverPanel from './components/PopoverPanel.vue'
import { usePopoverAria } from './composables/usePopoverAria'
import { usePopoverPanel } from './composables/usePopoverPanel'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<PopoverPanelOptions & {
    trigger?: PopoverTrigger
    disabled?: boolean
    showAfter?: number
    hideAfter?: number
    referenceElement?: HTMLElement | null
    virtualTriggering?: boolean
    virtualRef?: PopoverReference | null
    zIndex?: number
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
const reference = computed(() => props.virtualTriggering
  ? props.virtualRef ?? null
  : props.referenceElement ?? rootRef.value)
const referenceElement = computed(() => typeof HTMLElement !== 'undefined' && reference.value instanceof HTMLElement
  ? reference.value
  : null)
// 必须在面板归还前处理焦点，关闭后原触发器就不再持有该面板。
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
// v-show 负责动画。普通面板在退场结束后归还，持久面板保留本地插槽状态。
const panelMounted = shallowRef(false)
const { state, shared, popoverRef, updatePopoverPosition } = usePopoverPanel({
  options: props,
  id: panelId,
  get open() { return open.value },
  get reference() { return reference.value },
  get zIndex() { return zIndex.value },
  get ariaLabel() {
    return typeof attrs['aria-label'] === 'string'
      ? attrs['aria-label']
      : undefined
  },
  hoverEnter: handleHoverEnter,
  hoverLeave: handleHoverLeave,
  beforeEnter() { panelMounted.value = true },
  opened() { emit('opened') },
  closed() {
    panelMounted.value = false
    emit('closed')
  },
}, () => open.value || props.persistent || panelMounted.value)
const triggerElement = computed(() => props.virtualTriggering ? referenceElement.value : rootRef.value)
const triggers = computed(() => typeof props.trigger === 'string'
  ? [props.trigger]
  : props.trigger)
usePopoverAria(triggerElement, panelId, open, () => props.role, () => props.virtualTriggering)
const hoverCloseTimer = shallowRef<number>()
const hoverOpenTimer = shallowRef<number>()
const viewportTarget = computed(() => (open.value && typeof window !== 'undefined'
  ? window
  : null))
const tooltipScrollTarget = computed(() => props.role === 'tooltip' && (open.value || hoverOpenTimer.value !== undefined) && typeof window !== 'undefined'
  ? window
  : null)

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
const { start: openAfterLabelClick, stop: cancelLabelOpen } = useTimeoutFn(openPopover, 0, { immediate: false })
function closePopover() {
  pendingTap = false
  cancelLabelOpen()
  clearHoverOpenTimer()
  clearHoverCloseTimer()
  open.value = false
}
onModalClose(closePopover)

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
watch(() => open.value || hoverOpenTimer.value !== undefined, (active, _, onCleanup) => {
  if (active) {
    onCleanup(onClickOutside(rootRef, (event) => {
      if (!isPanelEvent(event))
        closePopover()
    }, {
      ignore: [popoverRef, triggerElement],
    }))
  }
}, { immediate: true })
// 触屏轻点后浏览器还会派发兼容鼠标事件。只在 click 切换一次，滚动取消或业务按钮主动关闭时不再打开。
function handlePointer(event: PointerEvent) {
  touch = event.pointerType === 'touch'
  pendingTap = touch && event.type === 'pointerdown'
  if (touch)
    clearHoverOpenTimer()
}
function cancelTap() {
  pendingTap = false
}
function handleClick(event: MouseEvent) {
  if (isPanelEvent(event))
    return
  if (!props.virtualTriggering && !props.disabled)
    event.stopPropagation()
  const tap = pendingTap && props.role === 'tooltip' && triggers.value.includes('hover')
  pendingTap = false
  // 原生标签会把焦点和点击转给关联控件，等转发完成再打开，避免被当成外部点击关闭。
  if (tap && !open.value && triggerElement.value?.closest('label')?.control) {
    openAfterLabelClick()
    return
  }
  if (tap || triggers.value.includes('click'))
    togglePopover()
}
function handleContextMenu(event: MouseEvent) {
  if (props.disabled || !triggers.value.includes('contextmenu') || isPanelEvent(event))
    return
  event.preventDefault()
  togglePopover()
}
function handleFocus(event: FocusEvent) {
  if (!open.value && event.target === previouslyFocused)
    return
  // 鼠标点击保留的焦点会在窗口激活时恢复，只有键盘焦点需要打开悬停提示
  if (triggers.value.includes('focus') || (event.target instanceof Element && event.target.matches(':focus-visible'))) {
    if (!pendingTap)
      touch = false
    handleHoverEnter(event)
  }
}
// 普通触发器由模板绑定事件，只有外部虚拟触发器需要跟随元素切换监听。
const triggerEvents = {
  pointerenter: handlePointer,
  pointerdown: handlePointer,
  pointercancel: cancelTap,
  click: handleClick,
  contextmenu: handleContextMenu,
  mouseenter: handleHoverEnter,
  focusin: handleFocus,
  mouseleave: handleHoverLeave,
  focusout: handleHoverLeave,
}
watch(() => props.virtualTriggering ? triggerElement.value : null, (element, _, onCleanup) => {
  if (!element)
    return
  for (const [type, handler] of Object.entries(triggerEvents)) {
    element.addEventListener(type, handler as EventListener)
    onCleanup(() => element.removeEventListener(type, handler as EventListener))
  }
}, { immediate: true, flush: 'post' })
watch([
  triggerElement,
  () => props.disabled,
  triggers,
], () => {
  cancelLabelOpen()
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
const handleEscape = useEscapeLayer(() => open.value && !props.disabled, closePopover)
useEventListener(viewportTarget, 'keydown', handleEscape)
function restoreFocus() {
  // 退场前归还面板内的焦点，让触发器连续保持激活态；点到其他控件时保留其焦点
  if (popoverRef.value?.contains(document.activeElement) && previouslyFocused?.isConnected)
    previouslyFocused.focus({ preventScroll: true })
  previouslyFocused = null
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
    :class="[ns.b(), virtualTriggering && 'contents']"
    :data-z-popover-trigger="virtualTriggering ? undefined : ''"
    v-bind="attrs"
    :aria-label="undefined"
    v-on="virtualTriggering ? {} : triggerEvents"
  >
    <slot v-if="!virtualTriggering" :id="panelId" name="reference" :open="open" :close="closePopover" :toggle="togglePopover" />

    <!-- 插槽仍在触发器所在的组件树中创建，跨面板复用时保留注入上下文。 -->
    <Teleport v-if="shared && popoverRef" :to="popoverRef">
      <slot :open="open" :close="closePopover" :toggle="togglePopover" />
    </Teleport>
    <PopoverPanel v-else-if="!shared && state" :state="state">
      <slot :open="open" :close="closePopover" :toggle="togglePopover" />
    </PopoverPanel>
  </div>
</template>
