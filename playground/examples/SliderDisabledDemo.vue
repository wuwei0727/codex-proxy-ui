<script setup lang="ts">
import { ZInputNumber, ZSlider, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const automatic = shallowRef(true)
const interval = shallowRef(1.5)
const bounds = {
  min: 0.5,
  max: 5,
  step: 0.5,
  unit: '秒',
}
</script>

<template>
  <ZSwitch v-model="automatic" label="自动调整重试间隔" />
  <ZSlider v-model="interval" v-bind="bounds" :disabled="automatic" aria-label="重试间隔" />
  <ZInputNumber v-model="interval" v-bind="bounds" :disabled="automatic" step-strictly aria-label="精确设置重试间隔" />
</template>
