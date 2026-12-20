<script setup lang="ts">
import type { VNode } from 'vue'
import type { TourProps, TourStepProps } from './types'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, provide, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useModalFocus } from '../../shared/composables/useModalFocus'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useZIndex } from '../../shared/composables/useZIndex'
import { lockBodyScroll, unlockBodyScroll } from '../../shared/utils/bodyScrollLock'
import { isComposingKey } from '../../shared/utils/keyboard'
import { flattenSlotNodes } from '../../shared/utils/slotNodes'
import { getThemeVarName } from '../../theme/namespace'
import TourFooter from './components/TourFooter.vue'
import TourStep from './components/TourStep.vue'
import { useTourPosition } from './composables/useTourPosition'
import { tourKey } from './context'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<TourProps>(), {
  appendTo: 'body',
  showArrow: true,
  showClose: true,
  closeOnPressEscape: true,
  targetAreaClickable: true,
  placement: 'bottom',
  mask: true,
  gap: () => ({ offset: 6, radius: 2 }),
  type: 'default',
  scrollIntoViewOptions: () => ({ block: 'center' }),
})
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'update:current': [current: number]
  'change': [current: number]
  'close': [current: number]
  'finish': []
}>()
const slots = defineSlots<{
  default: () => VNode[]
  indicators?: (scope: { current: number, total: number }) => VNode[]
}>()

const ns = useNamespace('tour')
const stepNs = useNamespace('tour-step')
const inner = shallowRef(0)
const current = computed(() => props.current ?? inner.value)
const total = shallowRef(0)
const step = shallowRef<Readonly<TourStepProps>>()
const stepClass = shallowRef<string>()
const panel = useTemplateRef('panel')
const titleId = `z-tour-title-${useId()}`
const descriptionId = `z-tour-description-${useId()}`
const { open, mask, path, position, side, arrow, arrowStyle, moving } = useTourPosition(props, current, step, panel)
const primary = computed(() => (step.value?.type ?? props.type) === 'primary')
const zIndex = useZIndex(() => props.modelValue, () => props.zIndex)

function change(value: number) {
  if (current.value === value)
    return
  if (props.current === undefined)
    inner.value = value
  emit('update:current', value)
}

function close() {
  emit('update:modelValue', false)
  emit('close', current.value)
}

watch(() => props.current, (value) => {
  if (value !== undefined)
    inner.value = value
}, { immediate: true })
watch(() => props.modelValue, (visible) => {
  if (!visible)
    change(0)
})
watch(current, (value) => {
  if (props.modelValue)
    emit('change', value)
}, { flush: 'post' })

let notifyStep: (() => void) | undefined
function closeStep() {
  close()
  notifyStep?.()
}

provide(tourKey, {
  props,
  titleId,
  descriptionId,
  register(active, notify) {
    step.value = active
    notifyStep = notify
    return () => {
      if (step.value === active) {
        step.value = undefined
        notifyStep = undefined
      }
    }
  },
  close: closeStep,
})

// 只挂载当前步骤，未到达的步骤不提前执行插槽或解析目标。
function ActiveStep() {
  const steps = flattenSlotNodes(slots.default()).filter(node => node.type === TourStep)
  total.value = steps.length
  const active = steps[current.value]
  stepClass.value = active?.props?.class
  return active ?? null
}

const { rememberFocus, focusInitial, restoreFocus, handleKeydown } = useModalFocus(panel, {
  isOpen: () => open.value,
  onEscape() {
    if (props.closeOnPressEscape)
      close()
  },
})
function advance(direction: -1 | 1) {
  const button = direction === 1
    ? step.value?.nextButtonProps
    : step.value?.prevButtonProps
  if (button?.disabled || button?.loading || (direction < 0 && current.value === 0))
    return
  if (direction === 1 && current.value === total.value - 1) {
    closeStep()
    emit('finish')
  }
  else {
    change(current.value + direction)
  }
  button?.onClick?.()
}

const viewport = computed(() => open.value ? window : null)
useEventListener(viewport, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape')
    return handleKeydown(event)
  if (!(event.target instanceof Node) || !panel.value?.contains(event.target))
    return
  if (event.key === 'Tab' && mask.value)
    return handleKeydown(event)
  if (event.defaultPrevented || isComposingKey(event) || event.ctrlKey || event.altKey || event.metaKey)
    return
  if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input,textarea,select,[role="slider"],[role="combobox"]')))
    return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    advance(event.key === 'ArrowLeft'
      ? -1
      : 1)
  }
})
watch(open, (visible) => {
  if (visible)
    rememberFocus()
  else
    restoreFocus()
})
watch([open, current], ([visible]) => {
  if (visible)
    void nextTick(focusInitial)
}, { flush: 'post' })
watch(() => open.value && !!mask.value, (locked, _, onCleanup) => {
  if (locked) {
    lockBodyScroll()
    onCleanup(unlockBodyScroll)
  }
})
</script>

<template>
  <Teleport :to="appendTo">
    <Transition name="z-fade" appear>
      <div v-if="modelValue" v-bind="$attrs" :class="[ns.b(), ns.m(step?.type ?? type)]" class="pointer-events-none fixed inset-0" :style="{ zIndex }">
        <div
          v-if="step && mask" aria-hidden="true" class="absolute inset-0"
          :class="[ns.e('mask'), { 'pointer-events-auto': moving || !targetAreaClickable }]"
          :style="typeof mask === 'object' ? mask.style : undefined"
        >
          <svg class="size-full">
            <path
              :d="path" fill-rule="evenodd" class="pointer-events-auto"
              :fill="typeof mask === 'object' && mask.color || `var(${getThemeVarName('color-bg-mask')})`"
            />
          </svg>
        </div>
        <Transition :name="side ? 'z-slide-fade' : 'z-fade'" appear>
          <section
            v-show="step" ref="panel" role="dialog" tabindex="-1" data-z-overlay
            :aria-modal="mask ? true : undefined" :aria-labelledby="titleId" :aria-describedby="descriptionId"
            :data-z-placement="side"
            class="pointer-events-auto absolute w-88 max-w-[calc(100vw-1rem)] rounded-z-lg text-z shadow-z-popover outline-none"
            :class="[ns.e('panel'), primary ? 'bg-(--z-button-primary-bg) text-(--z-button-primary-color)' : 'bg-z-bg-elevated text-z-text']"
            :style="[position, step?.contentStyle ?? contentStyle]"
          >
            <span v-if="arrow" class="pointer-events-none absolute size-2 rotate-45 bg-inherit" :class="[ns.e('arrow'), { 'transition-[left,top] duration-z-base ease-z-enter motion-reduce:transition-none': moving }]" :style="arrowStyle" />
            <div :class="[ns.e('content'), step && stepNs.b(), stepClass]" class="relative max-h-[calc(100dvh-1rem)] overflow-auto overscroll-contain p-4 wrap-anywhere" aria-live="polite">
              <ActiveStep :key="current" />
              <TourFooter v-if="step" :step="step" :current="current" :total="total" :primary="primary" @advance="advance">
                <template v-if="slots.indicators" #default>
                  <slot name="indicators" :current="current" :total="total" />
                </template>
              </TourFooter>
            </div>
          </section>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
