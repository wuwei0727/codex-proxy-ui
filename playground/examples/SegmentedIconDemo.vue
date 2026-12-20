<script setup lang="ts">
import { ZSegmented } from '@codex-proxy/ui/segmented'
import { LayoutGrid, List } from '@lucide/vue'
import { shallowRef } from 'vue'

const layout = shallowRef('grid')
const views = [
  { value: 'grid', label: '网格', icon: LayoutGrid },
  { value: 'list', label: '列表', icon: List },
]
const files = ['月度报告', '用量明细', '任务日志', '项目清单']
</script>

<template>
  <ZSegmented v-model="layout" class="w-22" display="icon" aria-label="文件布局" :options="views" />
  <ul class="grid gap-2" :class="layout === 'grid' ? 'grid-cols-2' : 'grid-cols-1'">
    <li v-for="file in files" :key="file" class="rounded-z bg-z-fill-quaternary px-3" :class="layout === 'grid' ? 'py-5 text-center' : 'py-2'">
      {{ file }}
    </li>
  </ul>
</template>
