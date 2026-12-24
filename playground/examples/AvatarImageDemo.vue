<script setup lang="ts">
import { ZAvatar, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="47" font-size="40" text-anchor="middle">🌱</text></svg>'
const logo = `data:image/svg+xml,${encodeURIComponent(svg)}`
const invalidImage = 'data:image/png;base64,AA=='
const broken = shallowRef(false)
const failures = shallowRef(0)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex items-center gap-4">
      <ZAvatar :size="64" :src="broken ? invalidImage : logo" alt="青苗工作室" @error="failures++">
        青
      </ZAvatar>
      <output aria-label="图片加载失败次数">加载失败 {{ failures }} 次</output>
    </div>
    <ZSwitch v-model="broken" label="使用损坏的图片" />
  </div>
</template>
