<script setup lang="ts">
import type { ScrollbarDirection } from '@codex-proxy/ui/scrollbar'
import { ZScrollbar } from '@codex-proxy/ui/scrollbar'
import { shallowRef } from 'vue'

const total = 22
const limit = shallowRef(8)

function loadMore(direction: ScrollbarDirection) {
  if (direction === 'bottom' && limit.value < total)
    limit.value = Math.min(limit.value + 8, total)
}
</script>

<template>
  <ZScrollbar :max-height="200" always @end-reached="loadMore">
    <ol class="grid gap-2 pr-4">
      <li v-for="n in limit" :key="n" class="flex items-center justify-between rounded-z bg-z-fill-quaternary px-3 py-2">
        导出批次 {{ n }}
        <span class="text-z-text-secondary">{{ n * 100 - 99 }}–{{ n * 100 }} 条</span>
      </li>
    </ol>
  </ZScrollbar>
  <output aria-label="加载进度" class="text-z-text-secondary">已显示 {{ limit }} / {{ total }} 个批次</output>
</template>
