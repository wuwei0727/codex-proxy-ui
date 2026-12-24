<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZWatermark } from '@codex-proxy/ui/watermark'
import { shallowRef } from 'vue'

const expanded = shallowRef(false)
</script>

<template>
  <ZWatermark content="内部预览" class="rounded-z-lg bg-z-fill-tertiary p-6">
    <div class="flex min-h-40 flex-col items-start justify-center gap-3">
      <strong class="text-z-lg">服务运行周报</strong>
      <span class="leading-relaxed text-z-text-secondary">本周共处理 12,840 次请求，平均响应时间 328 毫秒。</span>
      <span v-if="expanded">工作日平均 2,120 次，周末平均 1,120 次。</span>
      <ZButton size="small" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? '收起明细' : '查看明细' }}
      </ZButton>
    </div>
  </ZWatermark>
</template>
