<script setup lang="ts">
import { ZSpace, ZSwitch, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const vertical = shallowRef(false)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <ZSwitch v-model="vertical" label="纵向排列" />
    <ZSpace wrap :size="[16, 8]" :direction="vertical ? 'vertical' : 'horizontal'" :alignment="vertical ? 'flex-start' : 'center'">
      <ZTag size="large" type="primary">
        生产环境
      </ZTag>
      <span>3 个分组</span>
      <span class="text-z-sm text-z-text-secondary">上次同步在 10 分钟前</span>
    </ZSpace>
  </div>
</template>
