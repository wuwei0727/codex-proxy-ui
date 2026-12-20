<script setup lang="ts">
import { ZButton, ZImage } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const failed = shallowRef(true)
const logo = `${import.meta.env.BASE_URL}logo.svg`
</script>

<template>
  <ZImage class="size-24 rounded-z" :src="failed ? 'data:,' : logo" fit="contain" alt="Codex Proxy">
    <template #placeholder>
      加载中
    </template>
    <template #error>
      <span class="grid size-full place-items-center bg-z-fill-alter text-z-xs text-z-text-secondary">无法显示</span>
    </template>
  </ZImage>
  <ZButton class="justify-self-start" size="small" @click="failed = !failed">
    {{ failed ? '加载图标' : '模拟失败' }}
  </ZButton>
</template>
