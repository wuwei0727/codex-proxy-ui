<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui'
import { RefreshCw } from '@lucide/vue'
import { onBeforeUnmount, shallowRef } from 'vue'

const usage = shallowRef(320)
const loading = shallowRef(false)
let timer: ReturnType<typeof setTimeout>

function refresh() {
  loading.value = true
  timer = setTimeout(() => {
    usage.value += 12
    loading.value = false
  }, 1500)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <ZButton type="primary" :icon="RefreshCw" :loading="loading" @click="refresh">
      {{ loading ? '刷新中' : '刷新用量' }}
    </ZButton>
    <output aria-label="请求用量">已用 {{ usage }} 次</output>
  </div>
</template>
