<script setup lang="ts">
import { vLoading, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const loading = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="loading" label="显示加载蒙层" />
    <div v-loading="loading" class="grid min-h-28 place-items-center rounded-z-lg bg-z-fill-quaternary">
      <span>本月已处理 1,280 次请求</span>
    </div>
  </div>
</template>
