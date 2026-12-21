<script setup lang="ts">
import type { PopoverExpose } from '../popover/types'
import type { TooltipOptions } from './types'
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import Popover from '../popover/Popover.vue'

const props = withDefaults(defineProps<TooltipOptions>(), {
  visible: null,
  role: 'tooltip',
  autoClose: 0,
  placement: 'bottom',
  trigger: 'hover',
  showAfter: 0,
  showArrow: true,
  enterable: true,
  teleported: true,
  effect: 'light',
  offset: 12,
  content: '',
})
const emit = defineEmits<{ 'update:visible': [value: boolean], 'beforeShow': [], 'show': [], 'beforeHide': [], 'hide': [] }>()
defineSlots<{
  default?: (props: { open: boolean, close: () => void, toggle: () => void, id: string }) => unknown
  content?: () => unknown
}>()
const ns = useNamespace('tooltip')
const popover = useTemplateRef<PopoverExpose>('popover')
const local = shallowRef(false)
const controlled = computed(() => props.visible != null && !props['onUpdate:visible'])
const open = computed({
  get: () => !props.disabled && (!props.virtualTriggering || !!props.virtualRef) && (props.visible ?? local.value),
  set(value: boolean) {
    if (controlled.value || value === (props.visible ?? local.value))
      return
    if (props.visible == null)
      local.value = value
    emit('update:visible', value)
  },
})

watch(() => props.disabled, (disabled) => {
  if (disabled)
    popover.value?.close()
})
watch([
  open,
  () => props.autoClose,
  controlled,
], ([visible, delay, manual], _, onCleanup) => {
  if (!visible || manual || !delay || delay <= 0 || typeof window === 'undefined')
    return
  const timer = window.setTimeout(() => popover.value?.close(), delay)
  onCleanup(() => window.clearTimeout(timer))
}, { immediate: true })

defineExpose({
  popperRef: popover,
  show: () => popover.value?.open(),
  hide: () => popover.value?.close(),
  updatePopper: () => popover.value?.updatePosition(),
})
</script>

<template>
  <Popover
    ref="popover"
    v-model="open"
    :class="[ns.b(), ns.is('open', open), ns.is('disabled', disabled)]"
    :role="role"
    :persistent="persistent"
    :aria-label="ariaLabel"
    :placement="placement"
    :trigger="trigger"
    :virtual-triggering="virtualTriggering"
    :virtual-ref="virtualRef"
    :disabled="disabled || controlled"
    :offset="offset"
    :show-arrow="showArrow"
    :show-after="showAfter"
    :hide-after="hideAfter"
    :enterable="enterable"
    :teleported="teleported"
    :append-to="appendTo"
    :z-index="zIndex"
    :transition="transition"
    :arrow-surface-class="effect === 'dark' ? 'bg-z-bg-spotlight' : undefined"
    @open="emit('beforeShow')"
    @opened="emit('show')"
    @close="emit('beforeHide')"
    @closed="emit('hide')"
  >
    <template #reference="reference">
      <slot v-bind="reference" />
    </template>
    <div
      class="max-w-[min(24rem,calc(100vw-2rem))] rounded-z-lg px-2.5 py-1.5 text-z-xs wrap-anywhere"
      :class="[ns.e('content'), ns.em('content', effect), popperClass, effect === 'dark' && 'bg-z-bg-spotlight text-z-text-light-solid']"
      :style="popperStyle"
    >
      <slot name="content">
        {{ content }}
      </slot>
    </div>
  </Popover>
</template>
