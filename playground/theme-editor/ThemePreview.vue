<script setup lang="ts">
import type { ThemeTokens } from '@codex-proxy/ui/theme'
import type { ThemeEditorPreview } from '@codex-proxy/ui/theme-editor'
import { ZAvatar, ZIconButton, ZSidebar } from '@codex-proxy/ui'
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
    <ZSidebar width="224px" :items="items" :default-active="scene === 'page' ? 'usage' : 'projects'" navigation-label="示例页面">
      <template #brand-icon>
        <span class="grid size-11 place-items-center rounded-z bg-(--z-brand-mark-bg) text-(--z-brand-mark-color)">
          <Orbit :size="26" />
        </span>
      </template>
      <template #brand>
        <strong class="text-base font-extrabold">Codex Proxy</strong>
        <span class="text-z-xs text-z-text-tertiary">工作空间</span>
      </template>
      <template #footer>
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
      </template>
    </ZSidebar>
    <UsageOverview v-if="scene === 'page'" />
    <ComponentPreview v-else :tokens="tokens" />
  </div>
</template>
