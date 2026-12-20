<script setup lang="ts">
import { ZButton, ZImageViewer } from '@codex-proxy/ui'
import { shallowRef } from 'vue'
import dark from '../../docs/images/banner-dark.webp'
import light from '../../docs/images/banner-light.webp'

const open = shallowRef(false)
const index = shallowRef(1)
const banners = [light, dark]
</script>

<template>
  <div class="demo-row">
    <ZButton @click="open = true">
      继续预览
    </ZButton>
    <output aria-label="当前图片">当前图片 · {{ index ? '深色横幅' : '浅色横幅' }}</output>
  </div>
  <ZImageViewer
    v-if="open"
    :url-list="banners" :initial-index="index"
    teleported @switch="index = $event" @close="open = false"
  >
    <template #toolbar="{ actions, next }">
      <div class="flex flex-wrap gap-2">
        <ZButton size="small" @click="actions('zoomOut')">
          缩小
        </ZButton>
        <ZButton size="small" @click="actions('zoomIn')">
          放大
        </ZButton>
        <ZButton size="small" @click="next">
          下一张
        </ZButton>
      </div>
    </template>
  </ZImageViewer>
</template>
