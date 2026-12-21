<script setup lang="ts">
import { ZSlider } from '@codex-proxy/ui/slider'
import { shallowRef } from 'vue'

const opacity = shallowRef(60)
</script>

<template>
  <div class="flex items-center gap-3">
    <span class="size-8 shrink-0 rounded-z bg-z-primary" :style="{ opacity: opacity / 100 }" />
    <ZSlider v-model="opacity" aria-label="不透明度" :min="0" :max="100" :step="5" unit="%" />
  </div>
</template>
