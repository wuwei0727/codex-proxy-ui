<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZTimeline, ZTimelineItem } from '@codex-proxy/ui/timeline'
import { Check, FileText, Send } from '@lucide/vue'
import { shallowRef } from 'vue'

const reverse = shallowRef(false)
</script>

<template>
  <div class="grid gap-4">
    <ZTimeline :reverse="reverse" mode="alternate" aria-label="文档审批记录">
      <ZTimelineItem timestamp="09:10" size="large" :icon="FileText" center>
        创建文档
      </ZTimelineItem>
      <ZTimelineItem timestamp="09:25" type="primary" size="large" :icon="Send" center>
        提交审批
      </ZTimelineItem>
      <ZTimelineItem timestamp="10:00" type="success" size="large" :icon="Check" center>
        审批通过
      </ZTimelineItem>
    </ZTimeline>
    <ZButton class="justify-self-start" @click="reverse = !reverse">
      {{ reverse ? '最早在前' : '最新在前' }}
    </ZButton>
  </div>
</template>
