<script setup lang="ts">
import { ZInputTag } from '@codex-proxy/ui'
import { ref } from 'vue'

const tags = ref(['开发', '测试'])
</script>

<template>
  <ZInputTag v-model="tags" aria-label="数量限制" :max="3" clearable />
  <output aria-label="环境数量" class="text-z-text-secondary">已选 {{ tags.length }} / 3 个环境</output>
</template>
