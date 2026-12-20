<script setup lang="ts">
import { ZButton, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const initial = ['默认', '开发', '测试', '生产']
const tags = shallowRef(initial)

function remove(tag: string) {
  tags.value = tags.value.filter(item => item !== tag)
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <ZTag v-for="tag in tags" :key="tag" closable :disabled="tag === '默认'" @close="remove(tag)">
      {{ tag }}
    </ZTag>
    <ZButton link type="primary" :disabled="tags.length === initial.length" @click="tags = initial">
      恢复全部
    </ZButton>
  </div>
</template>
