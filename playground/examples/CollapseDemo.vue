<script setup lang="ts">
import { ZButton, ZCollapse, ZCollapseItem } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const active = shallowRef(['status'])
</script>

<template>
  <div class="w-full">
    <ZButton size="small" :disabled="!active.length" @click="active = []">
      全部收起
    </ZButton>
    <ZCollapse v-model="active" class="mt-2">
      <ZCollapseItem name="status" title="运行状态">
        最近一次检查通过
      </ZCollapseItem>
      <ZCollapseItem name="history" title="检查记录">
        今天已完成 3 次检查
      </ZCollapseItem>
      <ZCollapseItem name="report" disabled title="报告生成中" />
    </ZCollapse>
  </div>
</template>
