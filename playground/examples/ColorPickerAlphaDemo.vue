<script setup lang="ts">
import { ZColorPicker } from '@codex-proxy/ui'
import { ref } from 'vue'

const color = ref('rgba(37, 99, 235, 0.5)')
</script>

<template>
  <ZColorPicker v-model="color" aria-label="透明度" show-alpha />
  <output aria-label="已确认色值" class="demo-value">已确认 · {{ color }}</output>
</template>
