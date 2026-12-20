<script setup lang="ts">
import { inject } from 'vue'
import { dropdownMenuKey } from '../context'

defineSlots<{ default: () => unknown }>()
const context = inject(dropdownMenuKey, undefined)
</script>

<template>
  <div
    :id="context?.id" :ref="context?.menu"
    role="menu" :aria-labelledby="context?.triggerId" tabindex="-1"
    :class="$attrs.class == null ? 'min-w-36 p-1.5' : undefined"
    @keydown="context?.navigate"
  >
    <slot />
  </div>
</template>
