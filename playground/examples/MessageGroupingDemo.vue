<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { zhHans } from '@codex-proxy/ui/locale'
import { createMessage } from '@codex-proxy/ui/message'
import { onBeforeUnmount } from 'vue'

const message = createMessage({ locale: zhHans })
onBeforeUnmount(() => message.closeAll())

function showReminder() {
  message.warning({
    message: '草稿尚未保存',
    placement: 'bottom',
    grouping: true,
    duration: 0,
    showClose: true,
  })
}
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <ZButton @click="showReminder">
      显示提醒
    </ZButton>
    <ZButton @click="message.info({ message: '已恢复上次编辑的内容', placement: 'bottom', plain: true })">
      追加消息
    </ZButton>
    <ZButton text @click="message.closeAll()">
      全部关闭
    </ZButton>
  </div>
</template>
