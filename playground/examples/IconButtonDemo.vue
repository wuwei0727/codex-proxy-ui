<script setup lang="ts">
import { ZButton, ZIconButton } from '@codex-proxy/ui'
import { RefreshCw } from '@lucide/vue'
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <ZButton type="primary" :icon="RefreshCw" round @click="count++">
      刷新
    </ZButton>
    <ZIconButton aria-label="刷新配置" :icon="RefreshCw" @click="count++" />
    <output aria-label="刷新次数">{{ count }}</output>
  </div>
</template>
