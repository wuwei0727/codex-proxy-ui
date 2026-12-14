<script setup lang="ts">
import { ZProgress, ZSlider } from '@codex-proxy/ui'
import { ref } from 'vue'

const usage = ref(64)
</script>

<template>
  <div class="grid gap-3">
    <span>今日额度</span>
    <ZProgress aria-label="今日额度" :percentage="usage" :stroke-width="10" :status="usage >= 80 ? 'warning' : ''" />
    <ZSlider v-model="usage" aria-label="调整用量" />
  </div>
</template>
