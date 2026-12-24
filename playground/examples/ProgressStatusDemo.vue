<script setup lang="ts">
import { ZProgress, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const flow = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="flow" label="流动条纹" />
    <ZProgress aria-label="正在导入" :percentage="68" :stroke-width="20" striped :striped-flow="flow" text-inside />
    <ZProgress aria-label="验证完成" :percentage="100" status="success" :format="() => '已完成'" />
    <ZProgress aria-label="导入失败" :percentage="35" status="exception">
      <template #default="{ percentage }">
        失败于 {{ percentage }}%
      </template>
    </ZProgress>
  </div>
</template>
