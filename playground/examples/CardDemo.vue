<script setup lang="ts">
import { ZCard, ZProgress } from '@codex-proxy/ui'
</script>

<template>
  <div class="grid min-w-0 justify-items-center rounded-z-lg bg-z-bg-layout p-4 sm:p-9">
    <ZCard header="本月请求用量" class="w-full max-w-md">
      <ZProgress :percentage="64" :stroke-width="8" aria-label="请求额度使用率" />
      <template #footer>
        <div class="flex flex-wrap justify-between gap-x-4 gap-y-1 text-z-sm text-z-text-secondary">
          <span>已用 6,400 次</span>
          <span>每月 1 日重置</span>
        </div>
      </template>
    </ZCard>
  </div>
</template>
