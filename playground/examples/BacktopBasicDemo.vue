<script setup lang="ts">
import { ZBacktop } from '@codex-proxy/ui'
import { ref } from 'vue'

const target = ref<HTMLElement>()
</script>

<template>
  <div class="w-full [contain:paint]">
    <div ref="target" role="region" tabindex="0" aria-label="变更记录" class="h-48 overflow-auto rounded-z-lg bg-z-bg-text-hover p-4 pb-16">
      <div v-for="n in 20" :key="n" class="py-2 text-z">
        第 {{ n }} 条变更记录
      </div>
    </div>
    <ZBacktop :target="target" :right="16" :bottom="16" />
  </div>
</template>
