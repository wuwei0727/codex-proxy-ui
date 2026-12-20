<script setup lang="ts">
import { ZTreeSelect } from '@codex-proxy/ui/tree-select'
import { ref } from 'vue'

const city = ref<number>()
const data = [
  {
    value: 1,
    label: '江苏',
    children: [
      { value: 11, label: '南京' },
      { value: 12, label: '苏州' },
    ],
  },
  {
    value: 2,
    label: '浙江',
    children: [
      { value: 21, label: '杭州' },
      { value: 22, label: '宁波' },
    ],
  },
]
</script>

<template>
  <ZTreeSelect
    v-model="city"
    :data="data"
    class="w-64 max-w-full"
    aria-label="城市"
    placeholder="选择或搜索城市"
    clearable
    filterable
  />
  <output aria-label="城市键" class="demo-value">城市键 · {{ city ?? '未选择' }}</output>
</template>
