<script setup lang="ts">
import { ZAvatar, ZBadge, ZButton, ZIconButton } from '@codex-proxy/ui'
import { Bell } from '@lucide/vue'
import { ref } from 'vue'

const unread = ref(12)
</script>

<template>
  <div class="flex flex-wrap items-center gap-7 py-2">
    <ZBadge :value="unread" :max="9" :show-zero="false">
      <ZIconButton :icon="Bell" variant="solid" :aria-label="`${unread} 条未读，切换已读状态`" @click="unread = unread ? 0 : 12" />
    </ZBadge>
    <ZBadge is-dot type="success" :offset="[-4, 4]">
      <ZAvatar alt="林澈，在线">
        林
      </ZAvatar>
    </ZBadge>
    <ZBadge value="新" type="primary">
      <ZButton @click="unread++">
        新增消息
      </ZButton>
    </ZBadge>
  </div>
</template>
