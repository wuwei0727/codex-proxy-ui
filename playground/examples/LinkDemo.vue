<script setup lang="ts">
import { ZLink } from '@codex-proxy/ui'
import { BookOpen, ExternalLink } from '@lucide/vue'
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <ZLink href="https://cn.vuejs.org/guide/introduction.html" target="_blank" rel="noopener noreferrer" type="primary" underline="never" :icon="BookOpen">
      Vue 指南
      <template #icon>
        <ExternalLink :size="14" aria-hidden="true" />
      </template>
    </ZLink>
    <ZLink href="https://cn.vuejs.org/api/" target="_blank" rel="noopener noreferrer" underline="never">
      Vue API
      <template #icon>
        <ExternalLink :size="14" aria-hidden="true" />
      </template>
    </ZLink>
  </div>
</template>
