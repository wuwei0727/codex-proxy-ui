<script setup lang="ts">
import { ZInput } from '@codex-proxy/ui/input'
import { ZTabPane, ZTabs } from '@codex-proxy/ui/tabs'
import { NotebookPen } from '@lucide/vue'
import { shallowRef } from 'vue'

const active = shallowRef('overview')
</script>

<template>
  <ZTabs v-model="active" aria-label="项目详情">
    <ZTabPane name="overview" label="概览">
      切换到备注页输入文字，再返回查看草稿
    </ZTabPane>
    <ZTabPane name="notes" lazy>
      <template #label>
        <NotebookPen :size="14" aria-hidden="true" />
        备注
      </template>
      <ZInput aria-label="项目备注" placeholder="输入项目备注" />
    </ZTabPane>
    <ZTabPane name="history" label="历史记录" disabled />
  </ZTabs>
</template>
