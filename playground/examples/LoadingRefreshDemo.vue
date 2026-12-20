<script setup lang="ts">
import { vLoading, ZButton, ZSwitch } from '@codex-proxy/ui'
import { onBeforeUnmount, shallowRef } from 'vue'

const loading = shallowRef(false)
const preserveContent = shallowRef(true)
const count = shallowRef(180)
let timer: ReturnType<typeof setTimeout>

function refresh() {
  loading.value = true
  timer = setTimeout(() => {
    count.value += 20
    loading.value = false
  }, 2000)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-4">
      <ZButton type="primary" :disabled="loading" @click="refresh">
        刷新统计
      </ZButton>
      <ZSwitch v-model="preserveContent" label="保留原内容" />
    </div>
    <div v-loading="{ loading, text: '更新统计中', preserveContent }" class="grid min-h-32 content-between gap-12 rounded-z-lg bg-z-fill-quaternary p-4">
      <span>今日请求</span>
      <output aria-label="今日请求次数">{{ count }} 次</output>
    </div>
  </div>
</template>
