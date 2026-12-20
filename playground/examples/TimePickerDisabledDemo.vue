<script setup lang="ts">
import { ZTimePicker } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const time = shallowRef<Date | null>(new Date(2026, 0, 1, 9, 30))

function disabledHours() {
  return Array.from({ length: 24 }, (_, hour) => hour).filter(hour => hour < 9 || hour > 17)
}
function disabledMinutes(hour: number) {
  return hour === 9
    ? Array.from({ length: 30 }, (_, minute) => minute)
    : []
}
function disabledSeconds(hour: number, minute: number) {
  return hour === 17 && minute === 59
    ? Array.from({ length: 59 }, (_, second) => second + 1)
    : []
}
</script>

<template>
  <ZTimePicker
    v-model="time"
    aria-label="预约时间"
    :disabled-hours="disabledHours"
    :disabled-minutes="disabledMinutes"
    :disabled-seconds="disabledSeconds"
    :save-on-blur="false"
  />
</template>
