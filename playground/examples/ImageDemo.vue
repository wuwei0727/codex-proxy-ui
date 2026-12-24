<script setup lang="ts">
import { ZImage } from '@codex-proxy/ui'
import dark from '../../docs/images/banner-dark.webp'
import light from '../../docs/images/banner-light.webp'

const banners = [light, dark]
</script>

<template>
  <div class="grid w-full gap-3 sm:grid-cols-2">
    <ZImage
      v-for="(banner, index) in banners"
      :key="banner"
      class="aspect-270/73 w-full rounded-z-lg"
      :src="banner"
      :alt="index === 0 ? '浅色横幅' : '深色横幅'"
      fit="cover"
      loading="lazy"
      :preview-src-list="banners"
      :initial-index="index"
      preview-teleported
      show-progress
    />
  </div>
</template>
