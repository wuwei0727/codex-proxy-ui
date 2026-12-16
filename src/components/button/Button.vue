<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import type { ButtonProps } from './types'
import { LoaderCircle } from '@lucide/vue'
import { computed, useTemplateRef } from 'vue'
import { useComponentSize } from '../../shared/size'
import { useFormDisabled } from '../form/composables/useFormDisabled'
import { buttonSurface } from './utils/surface'

const props = withDefaults(
  defineProps<ButtonProps>(),
  {
    variant: 'solid',
    loading: false,
    disabled: undefined,
    type: 'default',
    nativeType: 'button',
  },
)
const emit = defineEmits<{ click: [event: MouseEvent] }>()

defineSlots<{
  icon?: () => unknown
  loading?: () => unknown
  default: () => unknown
}>()

const componentSize = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)

const sizeClasses: Record<ComponentSize, string> = {
  small: 'h-z-control-sm gap-1.5 px-3 text-xs',
  default: 'h-z-control gap-2 px-4 text-z',
  large: 'h-z-control-lg gap-2.5 px-5 text-z-lg',
}

const iconSizes: Record<ComponentSize, number> = {
  small: 14,
  default: 15,
  large: 17,
}

const buttonRef = useTemplateRef<HTMLButtonElement>('button')
defineExpose({ focus: () => buttonRef.value?.focus(), blur: () => buttonRef.value?.blur(), get element() {
  return buttonRef.value
} })

const classes = computed(() => [
  'inline-flex shrink-0 touch-manipulation items-center justify-center border-0 font-bold leading-none outline-none transition-[background-color,box-shadow,color,opacity,scale,translate] duration-z-fast ease-z-standard motion-safe:enabled:active:translate-y-px motion-safe:enabled:active:scale-[0.985]',
  'focus-visible:ring-2 focus-visible:ring-z-control-outline focus-visible:ring-offset-2 focus-visible:ring-offset-z-bg-container',
  'disabled:cursor-not-allowed disabled:text-z-text-disabled disabled:shadow-none',
  props.variant === 'link' ? 'disabled:bg-transparent' : 'disabled:bg-z-bg-container-disabled',
  props.round ? 'rounded-full' : 'rounded-z-sm',
  sizeClasses[componentSize.value],
  buttonSurface(props.type, props.variant),
])
</script>

<template>
  <button ref="button" :type="nativeType" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined" @click="emit('click', $event)">
    <span v-if="loading" class="inline-grid shrink-0 place-items-center leading-none">
      <slot name="loading">
        <component :is="loadingIcon ?? LoaderCircle" class="animate-spin motion-reduce:animate-none" :size="iconSizes[componentSize]" aria-hidden="true" />
      </slot>
    </span>
    <span v-else-if="$slots.icon || icon" class="inline-grid shrink-0 place-items-center">
      <slot name="icon">
        <component :is="icon" :size="iconSizes[componentSize]" aria-hidden="true" />
      </slot>
    </span>
    <span class="inline-flex min-w-0 items-center justify-center gap-2">
      <slot />
    </span>
  </button>
</template>
