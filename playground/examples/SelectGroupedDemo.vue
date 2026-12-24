<script setup lang="ts">
import { ZSelect } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const environment = shallowRef('prod')
const environments = [
  { label: '默认环境', value: 'default' },
  {
    label: '在线环境',
    options: [
      { label: '生产环境', value: 'prod' },
      { label: '预发布环境', value: 'staging' },
    ],
  },
  {
    label: '已归档',
    disabled: true,
    options: [
      { label: '旧测试环境', value: 'legacy' },
    ],
  },
]
</script>

<template>
  <ZSelect v-model="environment" :options="environments" filterable aria-label="运行环境" class="w-60 max-w-full">
    <template #label="{ label, value }">
      {{ label }} <span class="text-z-text-tertiary">{{ value }}</span>
    </template>
  </ZSelect>
</template>
