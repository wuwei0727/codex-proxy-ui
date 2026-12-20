<script setup lang="ts">
import { ZButton, ZIconButton } from '@codex-proxy/ui'
import { Bookmark, BookmarkCheck } from '@lucide/vue'
import { shallowRef } from 'vue'

const saved = shallowRef(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <ZButton type="primary" :icon="saved ? BookmarkCheck : Bookmark" round @click="saved = !saved">
      {{ saved ? '取消收藏' : '收藏文档' }}
    </ZButton>
    <ZIconButton aria-label="收藏文档" :pressed="saved" @click="saved = !saved">
      <BookmarkCheck v-if="saved" />
      <Bookmark v-else />
    </ZIconButton>
  </div>
</template>
