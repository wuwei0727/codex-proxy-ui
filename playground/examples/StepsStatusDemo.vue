<script setup lang="ts">
import { ZButton, ZStep, ZSteps } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const failed = shallowRef(true)
</script>

<template>
  <ZSteps :active="failed ? 1 : 3" finish-status="success" :process-status="failed ? 'error' : 'process'" aria-label="发布状态">
    <ZStep title="构建" />
    <ZStep title="检查" :description="failed ? '缺少发布说明' : '已通过'" />
    <ZStep title="发布" />
  </ZSteps>
  <ZButton class="justify-self-start" @click="failed = !failed">
    {{ failed ? '补全说明并重试' : '模拟检查失败' }}
  </ZButton>
</template>
