<script setup lang="ts">
import { ZSkeleton, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const animated = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="animated" label="播放动画" />
    <div class="flex items-center gap-4" aria-hidden="true">
      <ZSkeleton shape="circle" class="size-12 shrink-0" :animated="animated" />
      <div class="grid min-w-0 flex-1 gap-3">
        <ZSkeleton shape="text" class="w-1/3" :animated="animated" />
        <ZSkeleton shape="text" class="w-4/5" :animated="animated" />
      </div>
    </div>
    <ZSkeleton as="div" class="h-20" :animated="animated" aria-hidden="true" />
  </div>
</template>
