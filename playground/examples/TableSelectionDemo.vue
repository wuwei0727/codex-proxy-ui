<script setup lang="ts">
import type { TableRowKey } from '@codex-proxy/ui'
import { defineTableColumns, ZButton, ZPagination, ZTable } from '@codex-proxy/ui'
import { computed, ref } from 'vue'

const data = [
  {
    id: 1,
    name: '晨间汇总',
    count: 38,
    enabled: true,
  },
  {
    id: 2,
    name: '任务巡检',
    count: 15,
    enabled: false,
  },
  {
    id: 3,
    name: '晚间汇总',
    count: 26,
    enabled: true,
  },
  {
    id: 4,
    name: '每周报告',
    count: 12,
    enabled: true,
  },
]
const page = ref(1)
const pageSize = ref(2)
const rows = computed(() => data.slice(pageSize.value * (page.value - 1), pageSize.value * page.value))
const selected = ref<TableRowKey[]>([])
const columns = defineTableColumns<typeof data[number]>([
  {
    key: 'selection',
    type: 'selection',
    width: 60,
    reserveSelection: true,
    selectable: row => row.enabled,
  },
  {
    key: 'name',
    label: '任务',
    minWidth: 96,
    resizable: true,
  },
  {
    key: 'count',
    label: '记录数',
    kind: 'numeric',
    width: 84,
    minWidth: 72,
    resizable: true,
  },
])
</script>

<template>
  <div class="grid gap-3">
    <div class="flex items-center gap-2">
      <span aria-live="polite">已选 {{ selected.length }} 项</span>
      <ZButton text :disabled="!selected.length" @click="selected = []">
        清空
      </ZButton>
    </div>
    <ZTable v-model:selected-row-keys="selected" :data="rows" :columns="columns" row-key="id" show-summary sum-text="合计" />
    <ZPagination v-model:current-page="page" v-model:page-size="pageSize" :total="data.length" :page-sizes="[2, 4]" />
  </div>
</template>
