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
  'flex min-h-9 w-full touch-manipulation items-center gap-2 rounded-z-sm border-0 bg-transparent px-3 text-left text-z leading-none font-emphasis outline-none transition-[background-color,color] duration-z-fast ease-z-standard',
  'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-z-control-outline',
  blocked.value
    ? 'cursor-not-allowed text-z-text-disabled'
    : props.type === 'danger'
      ? 'text-z-error-text hover:bg-z-error-container-hover hover:text-z-error-on-container'
      : 'text-z-text hover:bg-z-bg-text-hover',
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
    <span v-if="loading" :class="ns.e('loading')" class="inline-grid size-3.5 shrink-0 place-items-center">
      <slot name="loading">
        <LoaderCircle class="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      </slot>
    </span>
    <span v-else-if="$slots.icon" :class="ns.e('icon')" class="inline-grid shrink-0 place-items-center">
      <slot name="icon" />
    </span>
    <span :class="ns.e('label')" class="min-w-0 flex-1 truncate"><slot /></span>
  </button>
</template>
