<script setup lang="ts">
import { ZAnchor, ZAnchorLink } from '@codex-proxy/ui'
import { ref } from 'vue'

const container = ref<HTMLElement>()
const sections = [
  { id: 'access', title: '访问控制', detail: '仅工作区成员可访问项目' },
  { id: 'logs', title: '运行日志', detail: '保留最近七天的请求记录' },
  { id: 'alerts', title: '告警通知', detail: '连续失败三次时通知项目负责人' },
]
</script>

<template>
  <div class="grid w-full gap-3 text-z">
    <ZAnchor :container="container" aria-label="设置目录" direction="horizontal" type="underline" select-scroll-top @click.prevent>
      <ZAnchorLink v-for="item in sections" :key="item.id" :href="`#${item.id}`">
        {{ item.title }}
      </ZAnchorLink>
    </ZAnchor>
    <div ref="container" role="region" aria-label="设置说明" tabindex="0" class="h-32 overflow-auto rounded-z-lg bg-z-bg-text-hover">
      <section v-for="item in sections" :id="item.id" :key="item.id" tabindex="-1" class="min-h-32 p-4">
        <strong>{{ item.title }}</strong>
        <p class="mt-2 text-z-text-secondary">
          {{ item.detail }}
        </p>
      </section>
    </div>
  </div>
</template>
