<script setup lang="ts">
import { ZDivider, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const details = shallowRef(false)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center">
      <span>成功 96 次</span>
      <ZDivider direction="vertical" />
      <span>失败 4 次</span>
      <template v-if="details">
        <ZDivider direction="vertical" />
        <span>成功率 96%</span>
      </template>
    </div>
    <ZSwitch v-model="details" label="显示成功率" />
  </div>
</template>
