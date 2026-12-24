<script setup lang="ts">
import { ZPagination, ZSwitch } from '@codex-proxy/ui'
import { computed, shallowRef } from 'vue'

const reports = [
  { name: '接口延迟日报', pending: false },
  { name: '失败请求明细', pending: true },
  { name: '用量趋势', pending: false },
  { name: '配额预警', pending: false },
  { name: '任务执行记录', pending: true },
  { name: '分组月报', pending: false },
  { name: '服务健康周报', pending: false },
]
const pendingOnly = shallowRef(false)
const page = shallowRef(1)
const pageSize = shallowRef(3)
const filtered = computed(() => pendingOnly.value
  ? reports.filter(report => report.pending)
  : reports)
const rows = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
</script>

<template>
  <ZSwitch v-model="pendingOnly" label="只看待审核" />
  <ul class="grid gap-1">
    <li v-for="row in rows" :key="row.name" class="flex items-center justify-between gap-3 rounded-z px-3 py-2 even:bg-z-fill-quaternary">
      {{ row.name }}
      <span :class="row.pending ? 'text-z-warning-text' : 'text-z-text-secondary'">{{ row.pending ? '待审核' : '已通过' }}</span>
    </li>
  </ul>
  <ZPagination
    v-model:current-page="page"
    v-model:page-size="pageSize"
    :total="filtered.length"
    :page-sizes="[3, 5]"
    hide-on-single-page
    @size-change="page = 1"
  />
</template>
