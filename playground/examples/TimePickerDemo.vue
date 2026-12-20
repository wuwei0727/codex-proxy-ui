<script setup lang="ts">
import { ZTimePicker } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const start = shallowRef('09:00')
</script>

<template>
  <ZTimePicker v-model="start" aria-label="开始时间" format="HH:mm" value-format="HH:mm" :clearable="false" />
  <output aria-label="开始时间" class="demo-value">开始时间 · {{ start ?? '未选择' }}</output>
</template>
