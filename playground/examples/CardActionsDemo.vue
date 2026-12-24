<script setup lang="ts">
import { ZButton, ZCard, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const enabled = shallowRef(true)
</script>

<template>
  <div class="rounded-z-lg bg-z-bg-layout p-4">
    <ZCard as="article" padding="compact" shadow="hover" description="每天 02:00 执行">
      <template #title>
        每日备份
      </template>
      <template #actions>
        <ZButton size="small" :type="enabled ? 'warning' : 'primary'" plain @click="enabled = !enabled">
          {{ enabled ? '暂停计划' : '恢复计划' }}
        </ZButton>
      </template>
      <template #body>
        <div class="flex flex-wrap items-center gap-3">
          <ZTag :type="enabled ? 'success' : 'default'">
            {{ enabled ? '已启用' : '已暂停' }}
          </ZTag>
          <span>{{ enabled ? '下次备份在明天 02:00' : '暂停期间不会创建新备份' }}</span>
        </div>
      </template>
    </ZCard>
  </div>
</template>
