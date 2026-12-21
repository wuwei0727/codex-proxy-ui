<script setup lang="ts">
import type { AsideProps } from '../types'
import { useNamespace } from '../../../shared/composables/useNamespace'

defineProps<AsideProps>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('aside')
</script>

<template>
  <aside :class="ns.b()" :style="{ width: width ?? undefined }">
    <slot />
  </aside>
</template>
