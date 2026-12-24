<script setup lang="ts">
import { ZAvatar, ZSkeleton, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const loading = shallowRef(true)
const members = [
  { name: '林澈', role: '工作区管理员' },
  { name: '许宁', role: '项目成员' },
]
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="loading" label="正在加载成员" />
    <div :aria-busy="loading" class="grid gap-4">
      <template v-if="loading">
        <div v-for="i in 2" :key="i" class="flex h-12 items-center gap-3" aria-hidden="true">
          <ZSkeleton shape="circle" class="size-10" />
          <div class="grid gap-2">
            <ZSkeleton shape="text" class="w-14" />
            <ZSkeleton shape="text" class="w-28" />
          </div>
        </div>
      </template>
      <template v-else>
        <div v-for="member in members" :key="member.name" class="flex h-12 items-center gap-3">
          <ZAvatar :size="40" aria-hidden="true">
            {{ member.name[0] }}
          </ZAvatar>
          <div class="grid">
            <strong>{{ member.name }}</strong>
            <span class="text-z-sm text-z-text-secondary">{{ member.role }}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
