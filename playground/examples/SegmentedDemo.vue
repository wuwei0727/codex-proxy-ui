<script setup lang="ts">
import { ZSegmented } from '@codex-proxy/ui/segmented'
import { ref } from 'vue'

const selected = ref('installed')
const options = [
  { label: '已安装', value: 'installed' },
  { label: '待更新', value: 'updates', disabled: true },
  { label: '扩展页', value: 'extensions' },
]
</script>

<template>
  <ZSegmented v-model="selected" aria-label="插件视图" :options="options" />
  <output aria-label="插件统计">{{ selected === 'installed' ? '已安装 6 个插件' : '2 个插件提供扩展页' }}</output>
</template>
