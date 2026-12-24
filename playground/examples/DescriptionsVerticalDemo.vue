<script setup lang="ts">
import { ZDescriptions, ZDescriptionsItem } from '@codex-proxy/ui/descriptions'
</script>

<template>
  <ZDescriptions direction="vertical" :column="3" class="w-full">
    <template #title>
      账号配额
    </template>
    <ZDescriptionsItem label="分组" :rowspan="2">
      生产环境
    </ZDescriptionsItem>
    <ZDescriptionsItem label="今日用量">
      32%
    </ZDescriptionsItem>
    <ZDescriptionsItem label="本周用量">
      61%
    </ZDescriptionsItem>
    <ZDescriptionsItem :span="2">
      <template #label>
        下次重置
      </template>
      周一 09:00
    </ZDescriptionsItem>
  </ZDescriptions>
</template>
