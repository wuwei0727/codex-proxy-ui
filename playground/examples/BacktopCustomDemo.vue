<script setup lang="ts">
import { ZBacktop } from '@codex-proxy/ui'
</script>

<template>
  <div class="w-full [contain:paint]">
    <div id="release-notes" role="region" tabindex="0" aria-label="发布记录" class="h-40 overflow-auto rounded-z-lg bg-z-bg-text-hover p-4 pb-16">
      <div v-for="n in 12" :key="n" class="py-2 text-z">
        发布版本 1.{{ 13 - n }}
      </div>
    </div>
    <ZBacktop target="#release-notes" :visibility-height="60" :right="16" :bottom="16" class="px-4">
      返回顶部
    </ZBacktop>
  </div>
</template>
