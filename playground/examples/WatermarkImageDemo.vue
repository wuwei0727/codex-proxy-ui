<script setup lang="ts">
import { ZSwitch } from '@codex-proxy/ui/switch'
import { ZWatermark } from '@codex-proxy/ui/watermark'
import { shallowRef } from 'vue'

const fail = shallowRef(false)
const logo = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80">
  <g fill="#5777bf" fill-opacity=".32">
    <path d="M8 40 40 8 72 40 40 72ZM30 40 40 50 50 40 40 30Z" fill-rule="evenodd"/>
    <text x="84" y="52" font-family="sans-serif" font-weight="600" font-size="34">Preview</text>
  </g>
</svg>`)}`
</script>

<template>
  <div class="grid gap-4">
    <ZSwitch v-model="fail" label="模拟图片加载失败" />
    <ZWatermark
      :image="fail ? 'data:image/png;base64,AAAA' : logo" content="内部预览" :gap="[72, 56]"
      :width="120" :height="40" :rotate="-15" class="min-h-52 rounded-z-lg bg-z-fill-tertiary"
    />
  </div>
</template>
