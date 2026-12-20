<script setup lang="ts">
import { ZDatePicker } from '@codex-proxy/ui'
import { ref } from 'vue'

const date = ref<string | null>(null)
</script>

<template>
  <ZDatePicker v-model="date" value-format="YYYY-MM-DD" aria-label="日期" />
  <output aria-label="日期" class="demo-value">日期 · {{ date ?? '未选择' }}</output>
</template>
