<script setup lang="ts">
import { ZButton, ZInput } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const sizes = { small: '小尺寸', default: '中尺寸', large: '大尺寸' } as const
const selected = shallowRef<keyof typeof sizes>('default')
const keyword = shallowRef('')
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <ZButton v-for="(label, size) in sizes" :key="size" :size="size" :plain="size !== selected" type="primary" :aria-pressed="size === selected" @click="selected = size">
        {{ label }}
      </ZButton>
    </div>
    <ZInput v-model="keyword" :size="selected" aria-label="搜索分组" placeholder="搜索分组" />
  </div>
</template>
