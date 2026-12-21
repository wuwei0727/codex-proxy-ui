<script setup lang="ts">
import { useNamespace } from '../../../shared/composables/useNamespace'

defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('main')
</script>

<template>
  <main :class="ns.b()">
    <slot />
  </main>
</template>
