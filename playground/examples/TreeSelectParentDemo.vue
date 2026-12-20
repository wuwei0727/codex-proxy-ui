<script setup lang="ts">
import { ZTreeSelect } from '@codex-proxy/ui/tree-select'
import { shallowRef } from 'vue'

const target = shallowRef<string>()
const folders = [
  {
    value: 'docs',
    label: '文档',
    children: [
      { value: 'manual', label: '手册' },
      { value: 'archive', label: '归档', disabled: true },
    ],
  },
]
</script>

<template>
  <ZTreeSelect v-model="target" :data="folders" check-strictly clearable aria-label="目标目录" placeholder="选择目录" />
  <output aria-label="目标目录键" class="demo-value">目标目录键 · {{ target ?? '未选择' }}</output>
</template>
