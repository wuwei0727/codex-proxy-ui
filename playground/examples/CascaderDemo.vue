<script setup lang="ts">
import type { CascaderValue } from '@codex-proxy/ui/cascader'
import { ZCascader } from '@codex-proxy/ui/cascader'
import { ref } from 'vue'

const value = ref<CascaderValue | null>()
const options = [
  {
    label: '江苏',
    value: 'js',
    children: [
      { label: '南京', value: 'nj' },
      { label: '苏州', value: 'sz' },
    ],
  },
  {
    label: '浙江',
    value: 'zj',
    children: [
      { label: '杭州', value: 'hz' },
      { label: '宁波', value: 'nb', disabled: true },
    ],
  },
]
</script>

<template>
  <div class="grid w-full gap-3">
    <ZCascader v-model="value" :options="options" filterable clearable placeholder="选择或搜索城市" aria-label="城市" />
    <span class="text-z-sm text-z-text-secondary">{{ value ? JSON.stringify(value) : '尚未选择城市' }}</span>
  </div>
</template>
