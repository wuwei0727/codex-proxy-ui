<script setup lang="ts">
import { ZSwitch, ZTimePicker } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const auto = shallowRef(false)
const time = shallowRef<string | null>(null)
const start = new Date(2026, 0, 1, 8, 30)
</script>

<template>
  <ZSwitch v-model="auto" label="失焦时保存" />
  <ZTimePicker
    v-model="time" class="w-44" placeholder="选择时间" :default-value="start" :save-on-blur="auto"
    format="HH:mm" value-format="HH:mm" aria-label="提醒时间"
  />
  <output aria-label="已保存时间" class="demo-value">已保存 · {{ time ?? '未设置' }}</output>
</template>
