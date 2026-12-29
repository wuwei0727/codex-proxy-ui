<script setup lang="ts">
import type { TableSortState } from '@codex-proxy/ui/table'
import { defineTableColumns, ZTable } from '@codex-proxy/ui/table'
import { computed, shallowRef } from 'vue'

const rows = [
  { id: 'A', group: 2, calls: 30 },
  { id: 'B', group: 1, calls: 10 },
  { id: 'C', group: 1, calls: 20 },
]
const columns = defineTableColumns<typeof rows[number]>([
  { key: 'id', label: '任务' },
  { key: 'group', label: '组号', sortable: true },
  { key: 'calls', label: '调用次数', sortable: true },
])
const sortState = shallowRef<TableSortState>({})
const sortedRows = computed(() => {
  const rules = Object.entries(sortState.value)
  return [...rows].sort((a, b) => {
    for (const [key, order] of rules) {
      if (key !== 'group' && key !== 'calls')
        continue
      const diff = a[key] - b[key]
      if (diff) {
        return order === 'asc'
          ? diff
          : -diff
      }
    }
    return 0
  })
})
</script>

<template>
  <div class="h-56">
    <ZTable v-model:sort-state="sortState" :columns="columns" :data="sortedRows" />
  </div>
</template>
