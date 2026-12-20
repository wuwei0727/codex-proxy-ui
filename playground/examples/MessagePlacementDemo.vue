<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { createMessage } from '@codex-proxy/ui/message'
import { onBeforeUnmount } from 'vue'

const message = createMessage()
const positions = [
  { placement: 'top-left', label: '左上' },
  { placement: 'top', label: '顶部' },
  { placement: 'top-right', label: '右上' },
  { placement: 'bottom-left', label: '左下' },
  { placement: 'bottom', label: '底部' },
  { placement: 'bottom-right', label: '右下' },
] as const
onBeforeUnmount(() => message.closeAll())
</script>

<template>
  <div class="grid grid-cols-3 gap-2">
    <ZButton
      v-for="{ placement, label } in positions" :key="placement"
      @click="message({ message: `${label} · 已保存`, placement, duration: 1800 })"
    >
      {{ label }}
    </ZButton>
  </div>
</template>
