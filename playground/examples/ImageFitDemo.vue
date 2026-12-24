<script setup lang="ts">
import { ZImage } from '@codex-proxy/ui'
import banner from '../../docs/images/banner-light.webp'

const modes = ['contain', 'cover', 'fill'] as const
</script>

<template>
  <div class="grid grid-cols-3 gap-3">
    <figure v-for="fit in modes" :key="fit" class="m-0 grid gap-2">
      <ZImage class="aspect-video w-full rounded-z bg-z-fill-alter" :fit="fit" :src="banner" :alt="`横幅 · ${fit}`" />
      <figcaption class="text-center text-z-sm text-z-text-secondary">
        {{ fit }}
      </figcaption>
    </figure>
  </div>
</template>
