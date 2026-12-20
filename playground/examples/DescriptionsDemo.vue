<script setup lang="ts">
import { ZDescriptions, ZDescriptionsItem } from '@codex-proxy/ui/descriptions'
import { ZSwitch } from '@codex-proxy/ui/switch'
import { shallowRef } from 'vue'

const border = shallowRef(false)
</script>

<template>
  <ZDescriptions title="请求概览" :column="2" :border="border" class="w-full">
    <template #extra>
      <ZSwitch v-model="border" label="独立标签列" />
    </template>
    <ZDescriptionsItem label="请求来源">
      桌面端
    </ZDescriptionsItem>
    <ZDescriptionsItem label="耗时" align="right">
      328 ms
    </ZDescriptionsItem>
    <ZDescriptionsItem label="路径" :span="2">
      /v1/responses
    </ZDescriptionsItem>
  </ZDescriptions>
</template>
