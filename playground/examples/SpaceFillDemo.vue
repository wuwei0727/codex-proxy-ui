<script setup lang="ts">
import { ZSlider, ZSpace } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const ratio = shallowRef(40)
const stats = [
  { label: '今日请求', value: '820' },
  { label: '本周请求', value: '4,608' },
  { label: '本月请求', value: '9,360' },
]
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex items-center gap-3">
      <span class="shrink-0">最小宽度 {{ ratio }}%</span>
      <ZSlider v-model="ratio" :min="25" :max="100" :step="5" aria-label="子项最小宽度" unit="%" />
    </div>
    <ZSpace fill :fill-ratio="ratio" size="default" class="w-full">
      <div v-for="item in stats" :key="item.label" class="grid w-full gap-1 rounded-z bg-z-fill-quaternary px-3 py-2">
        <span class="text-z-sm text-z-text-secondary">{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </ZSpace>
  </div>
</template>
