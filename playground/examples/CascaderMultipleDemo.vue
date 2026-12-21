<script setup lang="ts">
import type { CascaderProps, CascaderValue } from '@codex-proxy/ui/cascader'
import { ZCascader } from '@codex-proxy/ui/cascader'
import { ref } from 'vue'

const value = ref<CascaderValue | null>(['email', 'sms'])
const props: CascaderProps = {
  multiple: true,
  emitPath: false,
  label: 'name',
  value: 'id',
  children: 'items',
}
const options = [
  {
    name: '消息',
    id: 'messages',
    items: [
      { id: 'email', name: '邮件' },
      { id: 'sms', name: '短信' },
    ],
  },
  {
    name: '报告',
    id: 'reports',
    items: [
      { id: 'daily', name: '日报' },
      { id: 'weekly', name: '周报' },
    ],
  },
]
</script>

<template>
  <ZCascader v-model="value" class="w-64" :options="options" :props="props" collapse-tags collapse-tags-tooltip clearable aria-label="订阅内容" />
</template>
