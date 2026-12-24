<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { createNotification } from '@codex-proxy/ui/notification'
import { onBeforeUnmount } from 'vue'

const notify = createNotification()
const corners = [
  { position: 'top-left', label: '左上角' },
  { position: 'top-right', label: '右上角' },
  { position: 'bottom-left', label: '左下角' },
  { position: 'bottom-right', label: '右下角' },
] as const
onBeforeUnmount(() => notify.closeAll())
</script>

<template>
  <div class="grid grid-cols-2 gap-2">
    <ZButton
      v-for="{ position, label } in corners" :key="position"
      @click="notify.success({ position, title: '备份完成', message: '已保存 12 项配置', progress: true, deduplicate: true })"
    >
      {{ label }}
    </ZButton>
  </div>
</template>
