<script setup lang="ts">
import type { Component } from 'vue'
import type { LinkConfigContext } from './types'
import { computed, inject } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { textColors } from '../../shared/styles/text'
import { configProviderKey } from '../config-provider/context'

const props = withDefaults(defineProps<LinkConfigContext & {
  href?: string
  target?: string
  disabled?: boolean
  icon?: string | Component
}>(), {
  underline: undefined,
})
const emit = defineEmits<{ click: [event: MouseEvent] }>()
const ns = useNamespace('link')
const config = inject(configProviderKey, null)
const type = computed(() => props.type ?? config?.value.link?.type ?? 'default')
const underline = computed(() => props.underline ?? config?.value.link?.underline ?? 'hover')
const hover = {
  default: 'hover:text-z-primary-text',
  primary: 'hover:text-z-primary-text-hover',
  success: 'hover:text-z-success-text-hover',
  info: 'hover:text-z-info-text-hover',
  warning: 'hover:text-z-warning-text-hover',
  danger: 'hover:text-z-error-text-hover',
}
</script>

<template>
  <a
    :href="disabled ? undefined : href" :target="target"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : undefined"
    class="inline-flex items-center gap-1.5 rounded-z-sm align-middle font-emphasis underline-offset-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-z-control-outline"
    :class="[
      ns.b(), ns.m(type), ns.is('disabled', disabled),
      disabled ? 'cursor-not-allowed text-z-text-disabled no-underline' : [
        textColors[type], hover[type], 'cursor-pointer',
        underline === 'always' ? 'underline' : underline === 'hover' || underline === true ? 'no-underline hover:underline' : 'no-underline',
      ],
    ]"
    @click="disabled ? $event.preventDefault() : emit('click', $event)"
  >
    <component :is="icon" v-if="icon" class="size-[1em]" :class="ns.e('icon')" aria-hidden="true" />
    <slot />
    <slot name="icon" />
  </a>
</template>
