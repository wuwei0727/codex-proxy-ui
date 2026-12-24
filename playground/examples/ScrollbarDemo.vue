<script setup lang="ts">
import type { ScrollbarInstance } from '@codex-proxy/ui/scrollbar'
import { ZButton, ZScrollbar } from '@codex-proxy/ui'
import { shallowRef, useTemplateRef } from 'vue'

const log = useTemplateRef<ScrollbarInstance>('log')
const position = shallowRef({ scrollTop: 0, scrollLeft: 0 })
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <ZButton size="small" @click="log?.scrollToTop()">
      回到开头
    </ZButton>
    <ZButton size="small" @click="log?.scrollToBottom()">
      查看最新记录
    </ZButton>
    <span class="text-z-text-secondary tabular-nums">
      横向 {{ Math.round(position.scrollLeft) }} px · 纵向 {{ Math.round(position.scrollTop) }} px
    </span>
  </div>
  <ZScrollbar ref="log" :height="180" horizontal @scroll="position = $event">
    <ol class="grid min-w-max gap-1 pb-3">
      <li v-for="n in 24" :key="n" class="rounded-z px-3 py-2 whitespace-nowrap tabular-nums even:bg-z-fill-quaternary">
        09:{{ String(n).padStart(2, '0') }} · 归档任务 #{{ n }} 已完成，报告保存在 reports/daily/summary-{{ n }}.csv
      </li>
    </ol>
  </ZScrollbar>
</template>
