<script setup lang="ts">
import { ZButton, ZMarkdown, ZTextarea } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const initial = '### 值班交接\n\n- **已完成** 数据备份\n- 待核对 `usage.csv`'
const draft = shallowRef(initial)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZTextarea v-model="draft" aria-label="Markdown 源文" :rows="5" />
    <div class="flex items-center justify-between gap-3">
      <strong>预览</strong>
      <ZButton size="small" text :disabled="draft === initial" @click="draft = initial">
        恢复示例
      </ZButton>
    </div>
    <ZMarkdown :source="draft" />
    <span v-if="!draft" class="text-z-sm text-z-text-secondary">输入 Markdown 查看预览</span>
  </div>
</template>
