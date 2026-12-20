<script setup lang="ts">
import { ZSwitch, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const sizes = ['small', 'default', 'large'] as const
const solid = shallowRef(false)
const round = shallowRef(true)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <ZTag v-for="size in sizes" :key="size" :size="size" type="primary" :round="round" :effect="solid ? 'dark' : 'light'">
        开发组
      </ZTag>
      <ZTag type="primary" effect="plain">
        继承自团队
      </ZTag>
    </div>
    <div class="flex flex-wrap gap-4">
      <ZSwitch v-model="solid" label="实心背景" />
      <ZSwitch v-model="round" label="圆角标签" />
    </div>
  </div>
</template>
