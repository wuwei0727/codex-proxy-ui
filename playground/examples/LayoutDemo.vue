<script setup lang="ts">
import { ZCol, ZRow } from '@codex-proxy/ui'

const rows = [
  [24],
  [12, 12],
  [8, 8, 8],
  [6, 8, 10],
]
</script>

<template>
  <div class="grid w-full min-w-0 gap-3">
    <ZRow v-for="(columns, index) in rows" :key="index" :gutter="12">
      <ZCol v-for="(span, i) in columns" :key="i" :span="span">
        <div class="rounded-z py-3 text-center font-emphasis text-z-primary-text" :class="i % 2 ? 'bg-z-fill-tertiary' : 'bg-z-primary-container'">
          {{ span }}
        </div>
      </ZCol>
    </ZRow>
  </div>
</template>
