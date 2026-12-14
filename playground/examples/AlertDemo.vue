<script setup lang="ts">
import { ZAlert, ZButton } from '@codex-proxy/ui'
import { ref } from 'vue'

const connected = ref(false)
</script>

<template>
  <ZAlert v-if="!connected" type="warning" title="连接已断开" description="重新连接后继续同步。" show-icon :closable="false">
    <template #action>
      <ZButton size="small" @click="connected = true">
        重新连接
      </ZButton>
    </template>
  </ZAlert>
  <ZAlert v-else type="success" title="已恢复同步" close-text="知道了" show-icon @close="connected = false" />
</template>
