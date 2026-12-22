<script setup lang="ts">
import type { TableSort } from '@codex-proxy/ui/table'
import { ZPagination } from '@codex-proxy/ui/pagination'
import { defineTableColumns, useTableColumns, ZTable, ZTableColumnSettings } from '@codex-proxy/ui/table'
import { computed, shallowRef } from 'vue'

const currentPage = shallowRef(1)
const pageSize = shallowRef(5)
const sort = shallowRef<TableSort>()
const rows = Array.from({ length: 26 }, (_, index) => ({
  id: index + 1,
  name: `配置 ${index + 1}`,
  status: index % 2
    ? '已停用'
    : '已启用',
}))
const columns = defineTableColumns<typeof rows[number]>([
  {
    key: 'id',
    label: '序号',
    kind: 'numeric',
    width: 68,
    resizable: true,
    sortable: true,
  },
  {
    key: 'name',
    label: '名称',
    kind: 'identity',
    minWidth: 92,
    resizable: true,
    hideable: false,
  },
  {
    key: 'status',
    label: '状态',
    kind: 'status',
    width: 80,
    resizable: true,
  },
])
const { visibleColumns, columnOptions, setColumnVisible, setColumnOrder, resetColumns } = useTableColumns(columns, 'ui-playground-table-tools')
const sortedRows = computed(() => sort.value?.direction === 'desc'
  ? [...rows].reverse()
  : rows)
const pageRows = computed(() => sortedRows.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value))

function changeSort(next: TableSort | undefined) {
  sort.value = next
  currentPage.value = 1
}
</script>

<template>
  <div>
    <ZTableColumnSettings :options="columnOptions" @change="setColumnVisible" @reorder="setColumnOrder" @reset="resetColumns" />
  </div>
  <div class="h-88">
    <ZTable :columns="visibleColumns" :data="pageRows" row-key="id" :sort="sort" @sort-change="changeSort" />
  </div>
  <ZPagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :total="rows.length"
    :page-sizes="[5, 10, 20]"
    @size-change="currentPage = 1"
  />
</template>
