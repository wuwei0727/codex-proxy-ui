<script setup lang="ts">
import type { TreeInstance, TreeNodeData } from '@codex-proxy/ui/tree'
import { ZInput } from '@codex-proxy/ui/input'
import { ZTree } from '@codex-proxy/ui/tree'
import { ref, useTemplateRef } from 'vue'

const tree = useTemplateRef<TreeInstance>('tree')
const keyword = ref('')
const data = [
  {
    id: 'design',
    label: '设计',
    children: [
      { id: 'palette', label: '色板' },
      { id: 'layout', label: '布局' },
    ],
  },
  {
    id: 'widgets',
    label: '组件',
    children: [
      {
        id: 'form',
        label: '表单',
        children: [
          { id: 'input', label: '输入框' },
          { id: 'select', label: '选择器' },
        ],
      },
      { id: 'table', label: '表格' },
    ],
  },
]

function match(text: string, data: TreeNodeData) {
  return data.label.includes(text)
}
</script>

<template>
  <div class="grid w-80 max-w-full gap-3">
    <ZInput
      v-model="keyword"
      aria-label="筛选文档"
      placeholder="输入文档名称"
      clearable
      @input="tree?.filter($event)"
    />
    <ZTree
      ref="tree"
      :data="data"
      node-key="id"
      aria-label="组件文档"
      :default-expanded-keys="['form']"
      current-node-key="input"
      highlight-current
      :filter-node-method="match"
    />
  </div>
</template>
