<script setup lang="ts">
import { ZSpace, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const showGroup = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSpace spacer="·" size="small">
      <span>生产环境</span>
      <span v-if="showGroup">开发组</span>
      <span>已同步</span>
    </ZSpace>
    <ZSwitch v-model="showGroup" label="显示分组" />
  </div>
</template>
