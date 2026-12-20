<script setup lang="ts">
import { ZCard, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const rows = [
  { name: '生产', count: 860 },
  { name: '测试', count: 120 },
]
const total = rows.reduce((sum, row) => sum + row.count, 0)
const details = shallowRef(false)
</script>

<template>
  <div class="rounded-z-lg bg-z-bg-layout p-4">
    <ZCard padding="none" header-class="px-4 pt-4" body-class="px-4 pb-4" shadow="never">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <strong>请求统计</strong>
          <ZSwitch v-model="details" label="按环境拆分" size="small" />
        </div>
      </template>
      <div v-if="details" class="grid gap-2">
        <div v-for="row in rows" :key="row.name" class="flex justify-between">
          <span>{{ row.name }}</span>
          <span>{{ row.count }} 次</span>
        </div>
      </div>
      <div v-else class="flex justify-between">
        <span>总计</span>
        <span>{{ total }} 次</span>
      </div>
    </ZCard>
  </div>
</template>
