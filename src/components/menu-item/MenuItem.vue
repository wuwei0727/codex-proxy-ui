<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
import { computed, inject } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { dropdownSelectKey } from '../dropdown/context'

const props = withDefaults(defineProps<{
  type?: 'default' | 'danger'
  disabled?: boolean
  loading?: boolean
}>(), { type: 'default' })
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{
  icon?: () => unknown
  loading?: () => unknown
  default: () => unknown
}>()
const ns = useNamespace('menu-item')
const select = inject(dropdownSelectKey, undefined)
const blocked = computed(() => props.disabled || props.loading)
const classes = computed(() => [
  ns.b(),
  ns.m(props.type),
  ns.is('disabled', props.disabled),
  ns.is('loading', props.loading),
])

function handleClick(event: MouseEvent) {
  if (blocked.value)
    return
  emit('click', event)
  if (!event.defaultPrevented)
    select?.()
}
</script>

<template>
  <button
    type="button" :role="select ? 'menuitem' : undefined" :tabindex="select ? -1 : undefined"
    :class="classes" :disabled="blocked" :aria-busy="loading || undefined"
    @click="handleClick"
  >
    <span v-if="loading" :class="ns.e('loading')">
      <slot name="loading">
        <LoaderCircle class="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      </slot>
    </span>
    <span v-else-if="$slots.icon" :class="ns.e('icon')">
      <slot name="icon" />
    </span>
    <span :class="ns.e('label')"><slot /></span>
  </button>
</template>
