<script setup lang="ts">
import { ZAvatar, ZSwitch } from '@codex-proxy/ui'
import { UsersRound } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

const square = shallowRef(false)
const shape = computed(() => square.value ? 'square' : 'circle')
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-4">
      <ZAvatar :size="48" alt="林澈" :shape="shape">
        林
      </ZAvatar>
      <ZAvatar size="large" :icon="UsersRound" alt="团队" :shape="shape" />
      <ZAvatar alt="访客" :shape="shape" />
      <ZAvatar size="small" alt="许宁" :shape="shape">
        许
      </ZAvatar>
    </div>
    <ZSwitch v-model="square" label="方形头像" />
  </div>
</template>
