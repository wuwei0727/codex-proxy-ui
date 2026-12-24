<script setup lang="ts">
import { ZProgress, ZSlider } from '@codex-proxy/ui'
import { ref } from 'vue'

const percentage = ref(65)
</script>

<template>
  <div class="grid min-w-0 gap-5">
    <div class="flex flex-wrap items-center gap-6">
      <ZProgress type="circle" aria-label="同步进度" :percentage="percentage" :width="96" :status="percentage === 100 ? 'success' : ''" />
      <ZProgress type="dashboard" aria-label="已用容量" :percentage="percentage" :width="96" :status="percentage >= 80 ? 'warning' : ''">
        <template #default="{ percentage: used }">
          <span class="grid justify-items-center">
            <span>{{ used }}%</span>
            <span class="text-z-xs text-z-text-tertiary">已用</span>
          </span>
        </template>
      </ZProgress>
      <div class="inline-flex items-center gap-2 text-z-sm">
        <ZProgress type="circle" aria-label="报告上传进度" :percentage="percentage" :width="18" :stroke-width="2" :show-text="false" />
        报告.pdf
      </div>
    </div>
    <ZSlider v-model="percentage" aria-label="调整进度" />
  </div>
</template>
