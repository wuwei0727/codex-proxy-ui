<script setup lang="ts">
import type { StyleValue } from 'vue'
import { computed } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'

const props = withDefaults(defineProps<{
  value?: string | number
  max?: number
  isDot?: boolean
  hidden?: boolean
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  showZero?: boolean
  color?: string
  badgeClass?: string
  badgeStyle?: StyleValue
  offset?: readonly [number, number]
}>(), { max: 99, type: 'danger', showZero: true })
defineSlots<{ default?: () => unknown, content?: (props: { value: string | number | undefined }) => unknown }>()

const ns = useNamespace('badge')
const tones = {
  primary: 'bg-z-primary',
  success: 'bg-z-success',
  info: 'bg-z-info',
  warning: 'bg-z-warning',
  danger: 'bg-z-error',
}
const content = computed(() => typeof props.value === 'number' && props.value > props.max
  ? `${props.max}+`
  : props.value)
const hasValue = computed(() => props.value != null && props.value !== '' && (props.value !== 0 || props.showZero))
</script>

<template>
  <span class="relative inline-flex max-w-full align-middle" :class="[ns.b(), ns.m(type), ns.is('dot', isDot)]">
    <slot />
    <span
      v-if="!hidden && (isDot || hasValue)"
      class="pointer-events-none inline-flex items-center justify-center rounded-full text-z-xs leading-none font-bold whitespace-nowrap text-z-text-light-solid"
      :class="[
        ns.e('content'), badgeClass, tones[type], isDot ? 'size-2' : 'min-h-5 min-w-5 px-1.5',
        { 'absolute inset-e-0 top-0 translate-x-1/2 -translate-y-1/2': $slots.default },
      ]"
      :style="[{ backgroundColor: color, marginInlineEnd: offset ? `${-offset[0]}px` : undefined, marginTop: offset ? `${offset[1]}px` : undefined }, badgeStyle]"
    >
      <slot v-if="!isDot" name="content" :value="content">
        {{ content }}
      </slot>
    </span>
  </span>
</template>
