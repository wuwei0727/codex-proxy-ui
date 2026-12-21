<script setup lang="ts">
import { ZMenu, ZMenuItem, ZMenuItemGroup, ZSubMenu } from '@codex-proxy/ui/menu'
import { shallowRef } from 'vue'

const current = shallowRef('概览')
</script>

<template>
  <ZMenu mode="horizontal" menu-trigger="click" aria-label="项目导航" :default-active="current" @select="current = $event">
    <ZMenuItem index="概览">
      概览
    </ZMenuItem>
    <ZSubMenu index="管理">
      <template #title>
        管理
      </template>
      <ZMenuItemGroup title="团队">
        <ZMenuItem index="成员">
          成员
        </ZMenuItem>
        <ZMenuItem index="权限">
          权限
        </ZMenuItem>
      </ZMenuItemGroup>
      <ZMenuItemGroup title="项目">
        <ZMenuItem index="部署">
          部署
        </ZMenuItem>
        <ZMenuItem index="日志">
          日志
        </ZMenuItem>
      </ZMenuItemGroup>
    </ZSubMenu>
    <ZMenuItem index="帮助">
      帮助
    </ZMenuItem>
  </ZMenu>
  <div class="mt-3 rounded-z bg-z-fill-quaternary p-4">
    当前页面为「{{ current }}」
  </div>
</template>
