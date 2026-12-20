<script setup lang="ts">
import { ZButton, ZPageHeader, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const paused = shallowRef(false)
</script>

<template>
  <ZPageHeader title="同步计划">
    <template #description>
      <ZTag :type="paused ? 'warning' : 'success'">
        {{ paused ? '已暂停' : '运行中' }}
      </ZTag>
      <span class="text-z-sm">{{ paused ? '等待手动恢复' : '每 15 分钟同步一次' }}</span>
    </template>
    <template #actions>
      <ZButton :type="paused ? 'primary' : 'default'" @click="paused = !paused">
        {{ paused ? '恢复同步' : '暂停同步' }}
      </ZButton>
    </template>
  </ZPageHeader>
</template>
