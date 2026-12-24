<script setup lang="ts">
import { ZDatePicker } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const date = shallowRef<string | null>(null)
function weekend(day: Date) {
  return day.getDay() === 0 || day.getDay() === 6
}
</script>

<template>
  <ZDatePicker
    v-model="date" :disabled-date="weekend" aria-label="预约工作日"
    format="YYYY 年 MM 月 DD 日" value-format="YYYY-MM-DD" placeholder="选择工作日"
  />
  <output aria-label="提交值" class="demo-value">提交值 · {{ date ?? '未选择' }}</output>
</template>
