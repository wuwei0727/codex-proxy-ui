<script setup lang="ts">
import { inject } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { dropdownMenuKey } from '../context'

defineSlots<{ default: () => unknown }>()
const ns = useNamespace('dropdown-menu')
const context = inject(dropdownMenuKey, undefined)
</script>

<template>
  <div
    :id="context?.id" :ref="context?.menu"
    role="menu" :aria-labelledby="context?.triggerId" tabindex="-1"
    :class="[ns.b(), $attrs.class == null ? 'min-w-36 p-1.5' : undefined]"
    @keydown="context?.navigate"
  >
    <slot />
  </div>
</template>
