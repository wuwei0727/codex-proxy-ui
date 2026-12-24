<script setup lang="ts">
import { ZRadioGroup } from '@codex-proxy/ui/radio'
import { shallowRef } from 'vue'

const interval = shallowRef(30)
const options = [
  { value: 10, label: '10 秒' },
  { value: 30, label: '30 秒' },
  { value: 60, label: '1 分钟' },
  { value: 0, label: '暂停', disabled: true },
]
</script>

<template>
  <ZRadioGroup v-model="interval" :options="options" aria-label="刷新间隔" />
</template>
