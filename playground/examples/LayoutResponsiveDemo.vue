<script setup lang="ts">
import { ZCol, ZRow } from '@codex-proxy/ui'
</script>

<template>
  <ZRow :gutter="12" align="middle" justify="center" class="gap-y-3">
    <ZCol v-for="item in ['总请求', '成功率', '平均耗时', '活跃用户']" :key="item" :xs="24" :sm="12" :lg="{ span: 6, offset: 0 }">
      <div class="rounded-z bg-z-primary-container px-2 py-3 text-center text-z-primary-text">
        {{ item }}
      </div>
    </ZCol>
  </ZRow>
</template>
