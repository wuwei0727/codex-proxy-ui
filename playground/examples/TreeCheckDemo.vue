<script setup lang="ts">
import type { TreeInstance } from '@codex-proxy/ui/tree'
import { ZTree } from '@codex-proxy/ui/tree'
import { useTemplateRef } from 'vue'

const tree = useTemplateRef<TreeInstance>('tree')
const data = [
  {
    id: 1,
    label: '研发组',
    children: [
      { id: 2, label: '客户端' },
      { id: 3, label: '服务端' },
    ],
  },
  {
    id: 4,
    label: '运营组',
    children: [
      { id: 5, label: '内容运营' },
      { id: 6, label: '用户运营', disabled: true },
    ],
  },
]
</script>

<template>
  <div class="grid w-80 max-w-full gap-2">
    <ZTree
      ref="tree"
      :data="data"
      node-key="id"
      aria-label="通知范围"
      :default-checked-keys="[2]"
      default-expand-all
      show-checkbox
    />
    <span class="text-z-sm text-z-text-secondary">已选 {{ tree?.getCheckedKeys(true).length ?? 0 }} 个小组</span>
  </div>
</template>
