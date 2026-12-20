<script setup lang="ts">
import { ZButton, ZImageViewer } from '@codex-proxy/ui'
import { shallowRef } from 'vue'
import dark from '../../docs/images/banner-dark.webp'
import light from '../../docs/images/banner-light.webp'

const open = shallowRef(false)
const banners = [light, dark]
</script>

<template>
  <ZButton class="justify-self-start" @click="open = true">
    预览横幅
  </ZButton>
  <ZImageViewer
    v-if="open"
    :url-list="banners"
    :infinite="false"
    teleported
    hide-on-click-modal
    @close="open = false"
  >
    <template #progress="{ activeIndex, total }">
      第 {{ activeIndex + 1 }} 张，共 {{ total }} 张
    </template>
  </ZImageViewer>
</template>
