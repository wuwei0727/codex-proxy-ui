<script setup lang="ts">
import type { HeaderProps } from '../types'
import { useNamespace } from '../../../shared/composables/useNamespace'

defineProps<HeaderProps>()
defineSlots<{ default?: () => unknown }>()
const ns = useNamespace('header')
</script>

<template>
  <header :class="ns.b()" :style="{ height: height ?? undefined }">
    <slot />
  </header>
</template>
