<script setup lang="ts">
import { ZSlider, ZText } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const width = shallowRef(60)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex min-w-0 items-center gap-3" :style="{ width: `${width}%` }">
      <ZText type="primary" truncated>
        华东生产环境每周请求用量与响应时间汇总
      </ZText>
      <ZText class="shrink-0" size="small" type="default">
        CSV
      </ZText>
    </div>
    <ZSlider v-model="width" :min="40" aria-label="调整可用宽度" unit="%" />
  </div>
</template>
