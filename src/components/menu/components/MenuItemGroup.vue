<script setup lang="ts">
import { useId } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'

defineProps<{ title?: string }>()
defineSlots<{ title?: () => unknown, default: () => unknown }>()
const ns = useNamespace('menu-item-group')
const id = useId()
</script>

<template>
  <div role="group" :aria-labelledby="title || $slots.title ? id : undefined" :class="ns.b()">
    <div v-if="title || $slots.title" :id="id" :class="ns.e('title')">
      <slot name="title">
        {{ title }}
      </slot>
    </div>
    <slot />
  </div>
</template>
