<script setup lang="ts">
import { ZInput } from '@codex-proxy/ui'
import { Search } from '@lucide/vue'
import { ref } from 'vue'

const text = ref('请求工作台')
</script>

<template>
  <ZInput v-model="text" aria-label="搜索应用" :prefix-icon="Search" maxlength="24" show-word-limit clearable />
</template>
