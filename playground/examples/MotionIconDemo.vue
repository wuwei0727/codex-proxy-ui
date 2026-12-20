<script setup lang="ts">
import { ZMotionIcon } from '@codex-proxy/ui'
import { Box, Sparkles } from '@lucide/vue'
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <div class="flex items-center gap-2">
      <ZMotionIcon class="inline-grid size-12 place-items-center rounded-z-lg bg-z-fill-tertiary text-z-primary-text" aria-hidden="true">
        <Box :size="24" />
      </ZMotionIcon>
      <span>随机动效</span>
    </div>
    <div class="flex items-center gap-2">
      <ZMotionIcon variant="brand" class="inline-grid size-12 place-items-center rounded-z-lg bg-z-fill-tertiary text-z-primary-text" aria-hidden="true">
        <Sparkles :size="24" />
      </ZMotionIcon>
      <span>品牌动效</span>
    </div>
  </div>
</template>
