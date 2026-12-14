<script setup lang="ts">
import { ZAvatar, ZSwitch } from '@codex-proxy/ui'
import { UsersRound } from '@lucide/vue'
import { ref } from 'vue'

const logo = `${import.meta.env.BASE_URL}logo.svg`
const square = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <ZAvatar :src="logo" alt="Codex Proxy" :size="48" :shape="square ? 'square' : 'circle'">
      CP
    </ZAvatar>
    <ZAvatar :icon="UsersRound" alt="成员" :shape="square ? 'square' : 'circle'" />
    <ZAvatar size="small" alt="林澈" :shape="square ? 'square' : 'circle'">
      林
    </ZAvatar>
  </div>
  <ZSwitch v-model="square" label="方形头像" />
</template>
