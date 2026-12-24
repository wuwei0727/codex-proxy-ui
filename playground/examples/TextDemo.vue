<script setup lang="ts">
import { ZText } from '@codex-proxy/ui'
</script>

<template>
  <div class="flex flex-wrap items-baseline gap-3">
    <ZText size="large" tag="strong">
      处理结果
    </ZText>
    <ZText type="success">
      通过 86 项
    </ZText>
    <ZText type="warning">
      待核对 12 项
    </ZText>
    <ZText type="danger">
      失败 2 项
    </ZText>
    <ZText type="default" size="small">
      共 100 项
    </ZText>
  </div>
</template>
