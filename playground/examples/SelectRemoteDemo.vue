<script setup lang="ts">
import { ZSelect } from '@codex-proxy/ui'
import { onBeforeUnmount, shallowRef } from 'vue'

const groups = [
  { value: 'cn-east', label: '华东' },
  { value: 'cn-south', label: '华南' },
  { value: 'cn-north', label: '华北' },
]
const value = shallowRef<string>()
const results = shallowRef<typeof groups>([])
const loading = shallowRef(false)
let timer: ReturnType<typeof setTimeout> | undefined

function search(query: string) {
  clearTimeout(timer)
  const keyword = query.trim()
  loading.value = Boolean(keyword)
  if (!keyword) {
    results.value = []
    return
  }
  timer = setTimeout(() => {
    results.value = groups.filter(group => group.label.includes(keyword))
    loading.value = false
  }, 450)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <ZSelect
    v-model="value" filterable remote clearable default-first-option
    :remote-method="search" :options="results" :loading="loading"
    placeholder="输入华、东或南" aria-label="搜索区域"
    no-data-text="没有匹配区域"
  />
  <output aria-label="区域查询结果" class="demo-value">{{ loading ? '查询中…' : value ?? '尚未选择区域' }}</output>
</template>
