<script setup lang="ts">
import type { FooterProps } from '../types'
import { useNamespace } from '../../../shared/composables/useNamespace'

defineProps<FooterProps>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('footer')
</script>

<template>
  <footer :class="ns.b()" :style="{ height: height ?? undefined }">
    <slot />
  </footer>
</template>
