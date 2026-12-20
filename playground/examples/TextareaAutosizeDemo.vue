<script setup lang="ts">
import { ZFormItem, ZTextarea } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const note = shallowRef('周一检查执行记录\n周五汇总待处理任务')
</script>

<template>
  <ZFormItem label="交接事项">
    <ZTextarea v-model="note" :autosize="{ minRows: 2, maxRows: 5 }" placeholder="每行一项" />
  </ZFormItem>
</template>
