<script setup lang="ts">
import { ZButton, ZButtonGroup, ZSwitch } from '@codex-proxy/ui'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { shallowRef } from 'vue'

const page = shallowRef(2)
const total = 3
const vertical = shallowRef(false)
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 gap-4">
    <div class="flex flex-wrap items-center gap-4">
      <ZButtonGroup type="primary" size="small" :direction="vertical ? 'vertical' : 'horizontal'" aria-label="翻页">
        <ZButton :icon="ChevronLeft" :disabled="page === 1" @click="page--">
          上一页
        </ZButton>
        <ZButton :icon="ChevronRight" icon-position="right" :disabled="page === total" @click="page++">
          下一页
        </ZButton>
      </ZButtonGroup>
      <output aria-label="当前页码">第 {{ page }} / {{ total }} 页</output>
    </div>
    <ZSwitch v-model="vertical" label="纵向排列" />
  </div>
</template>
