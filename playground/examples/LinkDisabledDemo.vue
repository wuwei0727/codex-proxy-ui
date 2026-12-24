<script setup lang="ts">
import { ZLink, ZSwitch } from '@codex-proxy/ui'
import { Download } from '@lucide/vue'
import { shallowRef } from 'vue'

const ready = shallowRef(false)
const downloads = shallowRef(0)
const csv = 'group,requests\nproduction,860\ntest,120'
const url = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="ready" label="报表已生成" />
    <div class="flex flex-wrap items-center gap-3">
      <ZLink :href="url" download="usage.csv" type="primary" underline="never" :icon="Download" :disabled="!ready" @click="downloads++">
        下载用量报表
      </ZLink>
      <output aria-label="下载请求次数">已请求下载 {{ downloads }} 次</output>
    </div>
  </div>
</template>
