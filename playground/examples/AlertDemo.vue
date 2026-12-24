<script setup lang="ts">
import { ZAlert, ZButton } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const state = shallowRef<'offline' | 'restored' | 'syncing'>('offline')
</script>

<template>
  <ZAlert v-if="state === 'offline'" type="warning" title="连接已断开" description="重新连接后继续同步" show-icon :closable="false">
    <template #action>
      <ZButton size="small" @click="state = 'restored'">
        重新连接
      </ZButton>
    </template>
  </ZAlert>
  <ZAlert v-else-if="state === 'restored'" type="success" title="已恢复同步" close-text="知道了" show-icon @close="state = 'syncing'" />
  <div v-else class="flex flex-wrap items-center gap-3">
    <span>同步中</span>
    <ZButton size="small" @click="state = 'offline'">
      断开连接
    </ZButton>
  </div>
</template>
