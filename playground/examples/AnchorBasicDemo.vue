<script setup lang="ts">
import { ZAnchor, ZAnchorLink } from '@codex-proxy/ui'
import { ref } from 'vue'

const container = ref<HTMLElement>()
const sections = [
  { id: 'project', title: '新建项目', detail: '输入项目名称，选择工作区' },
  { id: 'members', title: '邀请成员', detail: '填写成员邮箱，分配访问权限' },
  { id: 'deploy', title: '部署服务', detail: '选择部署区域，确认发布版本' },
]
</script>

<template>
  <div class="flex w-full gap-5 text-z">
    <ZAnchor :container="container" :offset="12" select-scroll-top class="shrink-0" aria-label="项目步骤" @click.prevent>
      <ZAnchorLink href="#project" title="新建项目">
        <template #sub-link>
          <ZAnchorLink href="#members" title="邀请成员" />
        </template>
      </ZAnchorLink>
      <ZAnchorLink href="#deploy" title="部署服务" />
    </ZAnchor>
    <div ref="container" role="region" aria-label="操作说明" tabindex="0" class="h-48 flex-1 overflow-auto rounded-z-lg bg-z-bg-text-hover px-4 pt-3">
      <section v-for="item in sections" :id="item.id" :key="item.id" tabindex="-1" class="min-h-48">
        <strong>{{ item.title }}</strong>
        <p class="mt-2 text-z-text-secondary">
          {{ item.detail }}
        </p>
      </section>
    </div>
  </div>
</template>
