<script setup lang="ts">
import { ZProgress, ZSlider } from '@codex-proxy/ui'
import { getThemeVarName } from '@codex-proxy/ui/theme'
import { shallowRef } from 'vue'

const usage = shallowRef(65)
const limits = [
  { percentage: 60, color: `var(${getThemeVarName('color-success')})` },
  { percentage: 90, color: `var(${getThemeVarName('color-warning')})` },
  { percentage: 100, color: `var(${getThemeVarName('color-error')})` },
]
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZProgress :percentage="usage" :color="limits" :stroke-width="10" stroke-linecap="butt" aria-label="存储空间使用率" />
    <ZSlider v-model="usage" :step="5" unit="%" aria-label="调整存储用量" />
  </div>
</template>
