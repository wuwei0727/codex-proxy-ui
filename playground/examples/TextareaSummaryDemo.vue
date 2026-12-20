<script setup lang="ts">
import { ZButton, ZInput, ZTextarea } from '@codex-proxy/ui'
import { computed, shallowRef, useTemplateRef } from 'vue'

const title = shallowRef('服务巡检')
const report = computed(() => [title.value, '已检查 12 个服务', '未发现异常'].join('\n'))
const preview = useTemplateRef('preview')
</script>

<template>
  <ZInput v-model="title" aria-label="报告标题" placeholder="输入报告标题" />
  <ZTextarea ref="preview" :model-value="report" aria-label="报告预览" :rows="3" readonly resize="none" />
  <div>
    <ZButton @click="preview?.select()">
      全选报告内容
    </ZButton>
  </div>
</template>
