<script setup lang="ts">
import { ZSidebar } from '@codex-proxy/ui/sidebar'
import { CheckCheck, Inbox, Star } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

const active = shallowRef('inbox')
const folders = [
  { index: 'inbox', label: '收件箱', icon: Inbox },
  { index: 'starred', label: '星标', icon: Star },
  { index: 'read', label: '已读', icon: CheckCheck },
]
const messages = [
  { subject: '每周用量报告', starred: true, read: false },
  { subject: '备份已完成', starred: false, read: true },
  { subject: '新版本可用', starred: false, read: false },
]
const visible = computed(() => messages.filter(message =>
  active.value === 'inbox' || (active.value === 'starred'
    ? message.starred
    : message.read),
))
</script>

<template>
  <div class="@container">
    <div class="flex flex-col overflow-hidden rounded-z-lg bg-z-bg-layout @md:h-60 @md:flex-row">
      <div class="h-56 @md:h-full">
        <ZSidebar :items="folders" :default-active="active" width="12rem" navigation-label="邮件文件夹" @select="active = $event" />
      </div>
      <ul class="grid flex-1 content-start gap-2 p-4">
        <li v-for="message in visible" :key="message.subject" class="rounded-z bg-z-bg-container px-3 py-2">
          {{ message.subject }}
        </li>
      </ul>
    </div>
  </div>
</template>
