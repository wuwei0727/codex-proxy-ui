<script setup lang="ts">
import { ZCollapse, ZCollapseItem } from '@codex-proxy/ui'
import { Minus, Plus } from '@lucide/vue'
import { shallowRef } from 'vue'

const active = shallowRef('email')
</script>

<template>
  <ZCollapse v-model="active" class="w-full" accordion expand-icon-position="left">
    <ZCollapseItem name="email">
      <template #title="{ isActive }">
        邮件通知{{ isActive ? ' · 每周汇总' : '' }}
      </template>
      <template #icon="{ isActive }">
        <component :is="isActive ? Minus : Plus" aria-hidden="true" class="size-4" />
      </template>
      每周一发送上周的用量报告
    </ZCollapseItem>
    <ZCollapseItem name="site" title="站内通知">
      登录后在通知中心查看最新报告
    </ZCollapseItem>
  </ZCollapse>
</template>
