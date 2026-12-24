<script setup lang="ts">
import { ZButton, ZMessage } from '@codex-proxy/ui'

const types = {
  default: '默认',
  primary: '主要',
  success: '成功',
  info: '信息',
  warning: '警告',
  danger: '危险',
} as const
const appearances = {
  solid: '实心',
  plain: '浅色',
  text: '文字',
  link: '链接',
} as const
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div v-for="(name, appearance) in appearances" :key="appearance" class="flex flex-wrap items-center gap-3">
      <ZButton
        v-for="(label, type) in types" :key="type" :type="type"
        :plain="appearance === 'plain'" :text="appearance === 'text'" :link="appearance === 'link'"
        @click="ZMessage({ message: `${name}按钮 · ${label}`, duration: 1200, grouping: true })"
      >
        {{ label }}
      </ZButton>
    </div>
  </div>
</template>
