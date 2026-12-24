<script setup lang="ts">
import { ZInput } from '@codex-proxy/ui/input'
import { ZSlider } from '@codex-proxy/ui/slider'
import { ZWatermark } from '@codex-proxy/ui/watermark'
import { shallowRef } from 'vue'

const name = shallowRef('设计组')
const rotation = shallowRef(-22)
const spacing = shallowRef(72)
</script>

<template>
  <div class="grid min-w-0 gap-5 sm:grid-cols-[minmax(0,1fr)_12rem]">
    <ZWatermark
      :content="[name, '仅供评审']" :rotate="rotation" :gap="[spacing, spacing]" :offset="[18, 16]"
      :font="{ fontSize: 15, fontWeight: 600, fontGap: 5 }" class="min-h-60 rounded-z-lg bg-z-fill-tertiary"
    />
    <div class="grid min-w-0 content-center gap-4">
      <div class="grid min-w-0 gap-2">
        <span id="watermark-label">接收人</span>
        <ZInput id="watermark-recipient" v-model="name" :maxlength="12" aria-labelledby="watermark-label" />
      </div>
      <div class="grid min-w-0 gap-2">
        <span>旋转角度</span>
        <ZSlider v-model="rotation" :min="-90" :max="90" aria-label="旋转角度" unit="°" />
      </div>
      <div class="grid min-w-0 gap-2">
        <span>图案间距</span>
        <ZSlider v-model="spacing" :min="16" :max="140" aria-label="图案间距" unit="px" />
      </div>
    </div>
  </div>
</template>
