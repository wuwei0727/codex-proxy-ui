<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import { X } from '@lucide/vue'
import { computed, useId } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import { statusSurface } from '../../shared/styles/status'
import { textColors } from '../../shared/styles/text'

const props = withDefaults(defineProps<{
  type?: TagType
  size?: ComponentSize
  effect?: 'light' | 'dark' | 'plain'
  color?: string
  hit?: boolean
  round?: boolean
  closable?: boolean
  disabled?: boolean
  closeLabel?: string
}>(), {
  type: 'default',
  effect: 'light',
  round: false,
  closable: false,
  disabled: false,
  closeLabel: undefined,
})
// 关闭只通知调用方，由调用方决定是否移除标签。
defineEmits<{ close: [event: MouseEvent] }>()

defineSlots<{ default: () => unknown }>()

const ns = useNamespace('tag')
const componentSize = useComponentSize(() => props.size)

const locale = useLocale()

type TagType = 'default' | 'primary' | 'success' | 'info' | 'warning' | 'danger'

const contentId = useId()
const closeId = useId()

const solidColors: Record<TagType, string> = {
  default: 'bg-z-text-secondary',
  primary: 'bg-z-primary',
  success: 'bg-z-success',
  info: 'bg-z-info',
  warning: 'bg-z-warning',
  danger: 'bg-z-error',
}
const tone = computed(() => {
  if (props.disabled)
    return 'bg-z-bg-container-disabled text-z-text-disabled'
  if (props.effect === 'dark')
    return [solidColors[props.type], 'text-z-text-light-solid']
  if (props.effect === 'plain')
    return [textColors[props.type], 'bg-transparent']
  return statusSurface[props.type]
})
const sizeClasses: Record<ComponentSize, string> = {
  small: 'min-h-5 gap-1 px-1.5 py-0.5 text-z-xs',
  default: 'min-h-6 gap-1.5 px-2 py-0.5 text-z-xs',
  large: 'min-h-7 gap-2 px-2.5 py-1 text-z-sm',
}
const classes = computed(() => [
  ns.b(),
  ns.m(props.type),
  ns.m(props.effect),
  componentSize.value !== 'default' && ns.m(componentSize.value),
  ns.is('round', props.round),
  ns.is('closable', props.closable),
  ns.is('disabled', props.disabled),
  ns.is('hit', !props.disabled && props.hit),
  sizeClasses[componentSize.value],
  props.round ? 'rounded-full' : 'rounded-z',
  tone.value,
  !props.disabled && props.hit && 'inset-ring inset-ring-current',
])
</script>

<template>
  <span class="inline-flex w-fit max-w-full min-w-0 items-center align-middle font-emphasis leading-snug" :class="classes" :style="disabled ? undefined : { backgroundColor: color }">
    <span :id="closable ? contentId : undefined" class="min-w-0 wrap-anywhere" :class="ns.e('content')">
      <slot />
    </span>
    <button
      v-if="closable"
      type="button"
      :disabled="disabled"
      :class="ns.e('close')"
      :aria-label="closeLabel"
      :aria-labelledby="closeLabel ? undefined : `${closeId} ${contentId}`"
      class="inline-grid size-4 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-inherit outline-none transition-colors duration-z-fast ease-z-standard hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-z-control-outline active:bg-current/20 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      @click.stop="$emit('close', $event)"
    >
      <span :id="closeId" class="sr-only">{{ locale.common.remove }}</span>
      <X class="size-3" aria-hidden="true" />
    </button>
  </span>
</template>
