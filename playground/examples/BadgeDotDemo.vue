<script setup lang="ts">
import { ZAvatar, ZBadge, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const online = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex items-center gap-3">
      <ZBadge is-dot type="success" :hidden="!online" :offset="[-4, 4]">
        <ZAvatar alt="林澈">
          林
        </ZAvatar>
      </ZBadge>
      <span>林澈 · {{ online ? '在线' : '离线' }}</span>
    </div>
    <ZSwitch v-model="online" label="在线" />
  </div>
</template>
