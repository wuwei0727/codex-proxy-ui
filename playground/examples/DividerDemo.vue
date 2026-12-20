<script setup lang="ts">
import { ZButton, ZButtonGroup, ZDivider } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const positions = { left: '居左', center: '居中', right: '居右' } as const
const position = shallowRef<keyof typeof positions>('center')
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZButtonGroup size="small" aria-label="分组文字位置" class="justify-self-start">
      <ZButton v-for="(label, key) in positions" :key="key" :type="key === position ? 'primary' : 'default'" :aria-pressed="key === position" @click="position = key">
        {{ label }}
      </ZButton>
    </ZButtonGroup>
    <div>
      <span>09:00 开始导入</span>
      <ZDivider />
      <span>09:10 已导入 16 项</span>
      <ZDivider :content-position="position" border-style="dashed">
        未读消息
      </ZDivider>
      <span>09:12 导入完成</span>
    </div>
  </div>
</template>
