<script setup lang="ts">
import { ZAutocomplete, ZFormItem } from '@codex-proxy/ui'
import { ref } from 'vue'

const region = ref('')
const regions = [
  { name: '华东', code: 'cn-east' },
  { name: '华南', code: 'cn-south' },
  { name: '华北', code: 'cn-north' },
]

async function search(query: string) {
  await new Promise(resolve => setTimeout(resolve, 450))
  return regions.filter(item => item.name.includes(query) || item.code.includes(query))
}
</script>

<template>
  <ZFormItem label="部署区域" class="w-72 max-w-full">
    <ZAutocomplete
      v-model="region" :fetch-suggestions="search" :trigger-on-focus="false"
      value-key="name" highlight-first-item fit-input-width placeholder="输入区域名称或代码"
    >
      <template #header>
        建议区域
      </template>
      <template #default="{ item }">
        {{ item.name }}
        <span class="ms-auto font-mono text-z-sm text-z-text-secondary">{{ item.code }}</span>
      </template>
      <template #loading>
        正在查询区域
      </template>
      <template #footer>
        按回车填入当前区域
      </template>
    </ZAutocomplete>
  </ZFormItem>
</template>
