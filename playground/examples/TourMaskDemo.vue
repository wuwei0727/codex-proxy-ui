<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZSwitch } from '@codex-proxy/ui/switch'
import { ZTour, ZTourStep } from '@codex-proxy/ui/tour'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const masked = shallowRef(true)
const clickable = shallowRef(true)
const sync = shallowRef(false)
</script>

<template>
  <div class="grid justify-items-start gap-5">
    <div class="flex flex-wrap items-center gap-4">
      <ZSwitch v-model="masked" label="显示遮罩" />
      <ZSwitch v-model="clickable" label="允许点击目标" :disabled="!masked" />
    </div>
    <div class="flex flex-wrap items-center gap-5">
      <ZButton type="primary" @click="open = true">
        引导设置
      </ZButton>
      <span id="tour-sync" class="inline-flex">
        <ZSwitch v-model="sync" label="自动同步" />
      </span>
    </div>
    <ZTour
      v-model="open" placement="right" :target-area-clickable="clickable"
      :mask="masked && { color: 'var(--z-color-bg-mask)' }" :gap="{ offset: [12, 10], radius: 12 }"
    >
      <ZTourStep
        target="#tour-sync" title="自动同步"
        :description="masked && !clickable ? '此处只做演示，退出引导后可修改设置。' : '可以直接切换同步开关。'"
      />
    </ZTour>
  </div>
</template>
