<script setup lang="ts">
import { ZBadge, ZButton, ZIconButton, ZSwitch } from '@codex-proxy/ui'
import { Bell } from '@lucide/vue'
import { shallowRef } from 'vue'

const unread = shallowRef(9)
const showZero = shallowRef(false)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-5 py-2">
      <ZBadge :value="unread" :max="9" :show-zero="showZero">
        <ZIconButton :icon="Bell" variant="solid" aria-label="全部标为已读" :disabled="!unread" @click="unread = 0" />
      </ZBadge>
      <ZButton size="small" @click="unread++">
        新增消息
      </ZButton>
      <output aria-label="未读消息数量">未读 {{ unread }} 条</output>
    </div>
    <ZSwitch v-model="showZero" label="显示零值" />
  </div>
</template>
