<script setup lang="ts">
import type { TreeInstance } from '@codex-proxy/ui/tree'
import { ZButton } from '@codex-proxy/ui/button'
import { ZTree } from '@codex-proxy/ui/tree'
import { useTemplateRef } from 'vue'

const tree = useTemplateRef<TreeInstance>('tree')
const teams = [
  {
    id: 'all',
    label: '项目组',
    children: [
      { id: 'web', label: '前端' },
      { id: 'api', label: '后端' },
    ],
  },
]
</script>

<template>
  <div class="demo-row">
    <ZButton @click="tree?.setCheckedKeys(['web'])">
      恢复默认
    </ZButton>
    <ZButton @click="tree?.setCheckedKeys([])">
      清空
    </ZButton>
  </div>
  <ZTree
    ref="tree" :data="teams" node-key="id" aria-label="项目组权限"
    default-expand-all show-checkbox :default-checked-keys="['web']"
  />
  <div class="grid gap-1 text-z-sm" role="status">
    <span>提交的叶子键 · {{ tree?.getCheckedKeys(true).join('、') || '无' }}</span>
    <span>半选的父级键 · {{ tree?.getHalfCheckedKeys().join('、') || '无' }}</span>
  </div>
</template>
