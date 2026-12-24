<script setup lang="ts">
import { ZButton, ZConfigProvider, ZInput, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const compact = shallowRef(false)
const keyword = shallowRef('')
</script>

<template>
  <ZSwitch v-model="compact" label="紧凑布局" />
  <ZConfigProvider :size="compact ? 'small' : 'large'">
    <div class="flex items-center gap-2">
      <ZInput v-model="keyword" class="min-w-0 flex-1" aria-label="关键词" placeholder="输入关键词" />
      <ZButton :disabled="!keyword" @click="keyword = ''">
        清空
      </ZButton>
    </div>
    <ZInput v-model="keyword" readonly size="default" aria-label="固定尺寸预览" placeholder="固定为默认尺寸" />
  </ZConfigProvider>
</template>
