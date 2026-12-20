<script setup lang="ts">
import { ZButton, ZTimeline, ZTimelineItem } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const all = shallowRef(false)
const records = [
  {
    id: 4,
    time: '12:40',
    text: '服务恢复',
    type: 'success',
  },
  {
    id: 3,
    time: '12:35',
    text: '连接超时，开始重试',
    type: 'warning',
  },
  {
    id: 2,
    time: '12:30',
    text: '完成首次健康检查',
    type: 'primary',
  },
  {
    id: 1,
    time: '12:20',
    text: '启动后台服务',
    type: 'info',
  },
] as const
</script>

<template>
  <ZTimeline aria-label="运行记录">
    <ZTimelineItem
      v-for="event in all ? records : records.slice(0, 2)"
      :key="event.id" :timestamp="event.time" :type="event.type"
    >
      {{ event.text }}
    </ZTimelineItem>
  </ZTimeline>
  <ZButton class="justify-self-start" text @click="all = !all">
    {{ all ? '收起较早记录' : '查看较早记录' }}
  </ZButton>
</template>
