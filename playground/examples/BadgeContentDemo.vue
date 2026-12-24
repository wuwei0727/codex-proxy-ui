<script setup lang="ts">
import { ZBadge, ZSlider } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const pending = shallowRef(18)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <span>待审核</span>
      <ZBadge type="primary" :value="pending" :max="20">
        <template #content="{ value }">
          {{ value }} 项
        </template>
      </ZBadge>
      <ZBadge v-if="pending === 0" type="success" value="已清空" />
    </div>
    <ZSlider v-model="pending" :max="30" aria-label="待审核数量" />
  </div>
</template>
