<script setup lang="ts">
import type { ThemeTokens } from '@codex-proxy/ui/theme'
import type { ThemeEditorPreview } from '@codex-proxy/ui/theme-editor'
import { ZAside, ZAvatar, ZIconButton, ZMenu, ZMenuItem, ZScrollbar } from '@codex-proxy/ui'
import { Boxes, ChartNoAxesCombined, FileClock, KeyRound, Orbit, Palette, PanelLeftClose, Puzzle, Settings, Users } from '@lucide/vue'
import ComponentPreview from './ComponentPreview.vue'
import UsageOverview from './UsageOverview.vue'

defineProps<{ scene: ThemeEditorPreview, tokens: ThemeTokens }>()

const items = [
  { index: 'usage', label: '用量概览', icon: ChartNoAxesCombined },
  { index: 'projects', label: '项目管理', icon: Boxes },
  { index: 'members', label: '团队成员', icon: Users },
  { index: 'keys', label: 'API 密钥', icon: KeyRound },
  { index: 'logs', label: '调用日志', icon: FileClock },
  { index: 'plugins', label: '插件管理', icon: Puzzle },
  { index: 'theme', label: '外观设置', icon: Palette },
  { index: 'settings', label: '系统设置', icon: Settings },
]
</script>

<template>
  <div class="vp-raw absolute inset-0 flex bg-z-bg-layout text-z text-z-text">
    <ZAside width="224px" class="flex relative h-full min-h-0 flex-col overflow-hidden rounded-e-(--z-layout-sider-border-radius) bg-(--z-layout-sider-bg) bg-(image:--z-layout-sider-bg-image) shadow-z-layout-sider motion-safe:transition-[width] duration-z-slow ease-z-enter">
      <div class="mx-4 mt-6 flex h-12 shrink-0 items-center gap-3">
        <span class="grid size-11 place-items-center rounded-z bg-(--z-brand-mark-bg) text-(--z-brand-mark-color)">
          <Orbit :size="26" />
        </span>
        <div class="grid">
          <strong class="text-base font-extrabold">Codex Proxy</strong>
          <span class="text-z-xs text-z-text-tertiary">工作空间</span>
        </div>
      </div>
      <ZScrollbar class="my-6 min-h-0 flex-1">
        <ZMenu :default-active="scene === 'page' ? 'usage' : 'projects'" aria-label="示例页面">
          <ZMenuItem v-for="item in items" :key="item.index" :index="item.index">
            <component :is="item.icon" aria-hidden="true" />
            <template #title>
              {{ item.label }}
            </template>
          </ZMenuItem>
        </ZMenu>
      </ZScrollbar>
      <div class="mx-4 mb-6 shrink-0">
        <div class="flex items-center gap-2.5 rounded-z-lg bg-z-fill-quaternary p-2">
          <ZAvatar :size="32">
            林
          </ZAvatar>
          <div class="min-w-0 flex-1 whitespace-nowrap">
            <strong class="block text-z-sm font-bold">林舟</strong>
            <span class="block text-z-xs text-z-text-tertiary">管理员</span>
          </div>
          <ZIconButton text size="small" aria-label="收起侧栏" :icon="PanelLeftClose" />
        </div>
      </div>
    </ZAside>
    <UsageOverview v-if="scene === 'page'" />
    <ComponentPreview v-else :tokens="tokens" />
  </div>
</template>
