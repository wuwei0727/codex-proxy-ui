<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZTour, ZTourStep } from '@codex-proxy/ui/tour'
import { FileCheck2 } from '@lucide/vue'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const current = shallowRef(0)
const status = shallowRef('尚未开始')
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <ZButton id="tour-publish" type="primary" @click="open = true">
      查看发布流程
    </ZButton>
    <span role="status" class="text-z-sm text-z-text-secondary">{{ status }}</span>
    <ZTour
      v-model="open" v-model:current="current" :target-area-clickable="false"
      @close="index => status = `在第 ${index + 1} 步退出`" @finish="status = '已完成引导'"
    >
      <ZTourStep title="准备发布" description="开始前请检查文档标题和可见范围。" :next-button-props="{ children: '了解发布入口' }" />
      <ZTourStep type="primary" target="#tour-publish" :next-button-props="{ children: '知道了' }">
        <template #header>
          <span class="flex items-center gap-2"><FileCheck2 :size="18" />确认发布</span>
        </template>
        再次核对内容后即可发布。这里仅演示流程，不会实际发布文档。
      </ZTourStep>
      <template #indicators="{ current: index, total }">
        <span class="text-z-sm tabular-nums">{{ index + 1 }} / {{ total }}</span>
      </template>
    </ZTour>
  </div>
</template>
