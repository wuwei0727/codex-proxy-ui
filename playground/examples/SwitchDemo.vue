<script setup lang="ts">
import { ZSwitch } from '@codex-proxy/ui'
import { ref } from 'vue'

const enabled = ref(true)
const loading = ref(false)
</script>

<template>
  <ZSwitch v-model="enabled" label="自动同步" :loading="loading" />
  <ZSwitch v-model="loading" label="模拟保存中" />
</template>
