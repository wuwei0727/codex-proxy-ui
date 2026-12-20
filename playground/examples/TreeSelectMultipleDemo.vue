<script setup lang="ts">
import { ZTreeSelect } from '@codex-proxy/ui/tree-select'
import { ref } from 'vue'

const channels = ref<string[]>(['weekly', 'release'])
const data = [
  {
    id: 'product',
    name: '产品动态',
    items: [
      { id: 'release', name: '版本发布' },
      { id: 'preview', name: '功能预览' },
    ],
  },
  {
    id: 'report',
    name: '运营报告',
    items: [
      { id: 'weekly', name: '周报' },
      { id: 'monthly', name: '月报' },
    ],
  },
]
</script>

<template>
  <ZTreeSelect
    v-model="channels"
    :data="data"
    :props="{ label: 'name', children: 'items' }"
    node-key="id"
    class="w-80 max-w-full"
    aria-label="订阅内容"
    placeholder="选择订阅内容"
    multiple
    show-checkbox
    clearable
    collapse-tags
    collapse-tags-tooltip
    :max-collapse-tags="2"
  />
</template>
