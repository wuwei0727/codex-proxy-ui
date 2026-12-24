<script setup lang="ts">
import { ZAlert, ZSwitch } from '@codex-proxy/ui'
import { CalendarClock } from '@lucide/vue'
import { shallowRef } from 'vue'

const center = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="center" label="居中显示" />
    <ZAlert :center="center" show-icon :closable="false">
      <template #icon>
        <CalendarClock :size="16" />
      </template>
      <template #title>
        计划维护
      </template>
      周日 <strong>02:00 至 03:00</strong> 暂停同步
    </ZAlert>
  </div>
</template>
