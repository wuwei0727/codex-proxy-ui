<script setup lang="ts">
import { ZIconButton, ZMotionIcon } from '@codex-proxy/ui'
import { Bell, BellOff } from '@lucide/vue'
import { shallowRef } from 'vue'

const enabled = shallowRef(true)
</script>

<template>
  <div class="flex items-center gap-3">
    <ZIconButton text aria-label="接收通知" :pressed="enabled" @click="enabled = !enabled">
      <ZMotionIcon class="inline-flex" aria-hidden="true">
        <Bell v-if="enabled" />
        <BellOff v-else />
      </ZMotionIcon>
    </ZIconButton>
    <output aria-label="通知状态">{{ enabled ? '通知已开启' : '通知已关闭' }}</output>
  </div>
</template>
