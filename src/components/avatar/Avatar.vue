<script setup lang="ts">
import type { Component } from 'vue'
import type { ComponentSize } from '../../shared/types'
import { UserRound } from '@lucide/vue'
import { computed, shallowRef, watch } from 'vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'

const props = withDefaults(defineProps<{
  size?: ComponentSize | number
  shape?: 'circle' | 'square'
  icon?: Component
  src?: string
  srcSet?: string
  alt?: string
  fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
}>(), { shape: 'circle', fit: 'cover', alt: '' })
const emit = defineEmits<{ error: [event: Event] }>()
defineSlots<{ default?: () => unknown }>()

const ns = useNamespace('avatar')
const componentSize = useComponentSize(() => typeof props.size === 'number'
  ? undefined
  : props.size)
const sizes = { small: 'size-z-control-sm text-z-xs', default: 'size-z-control text-z', large: 'size-z-control-lg text-z-lg' }
const dimensions = computed(() => typeof props.size === 'number'
  ? { width: `${props.size}px`, height: `${props.size}px` }
  : undefined)
const failed = shallowRef(false)
const hasImage = computed(() => !failed.value && (props.src || props.srcSet))
watch([
  () => props.src,
  () => props.srcSet,
], () => {
  failed.value = false
})
function onError(event: Event) {
  failed.value = true
  emit('error', event)
}
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center overflow-hidden bg-z-primary-container align-middle font-bold text-z-primary-on-container"
    :class="[
      ns.b(), ns.m(shape), typeof size !== 'number' && ns.m(componentSize),
      sizes[componentSize], shape === 'square' ? 'rounded-z' : 'rounded-full',
    ]"
    :style="dimensions"
    :role="!hasImage && alt ? 'img' : undefined"
    :aria-label="!hasImage && alt ? alt : undefined"
  >
    <img v-if="hasImage" :src="src" :srcset="srcSet" :alt="alt" class="size-full" :class="ns.e('image')" :style="{ objectFit: fit }" @error="onError">
    <slot v-else>
      <component :is="icon ?? UserRound" class="size-1/2" :class="ns.e('icon')" aria-hidden="true" />
    </slot>
  </span>
</template>
