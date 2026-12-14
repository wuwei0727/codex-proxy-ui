<script setup lang="ts">
import { ZProgress } from '@codex-proxy/ui'
</script>

<template>
  <ZProgress aria-label="正在导入" :percentage="68" :stroke-width="20" striped striped-flow text-inside />
  <ZProgress aria-label="验证完成" :percentage="100" status="success" :format="() => '已完成'" />
  <ZProgress aria-label="导入失败" :percentage="35" status="exception">
    <template #default="{ percentage }">
      已暂停 · {{ percentage }}%
    </template>
  </ZProgress>
</template>
