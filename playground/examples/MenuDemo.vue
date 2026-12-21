<script setup lang="ts">
import { ZAside } from '@codex-proxy/ui/container'
import { ZIconButton } from '@codex-proxy/ui/icon-button'
import { ZMenu, ZMenuItem, ZSubMenu } from '@codex-proxy/ui/menu'
import { Box, ChartNoAxesColumn, FileText, LayoutDashboard, PanelLeftClose, PanelLeftOpen, Puzzle, Settings } from '@lucide/vue'
import { computed, shallowRef } from 'vue'

const collapse = shallowRef(false)
const activeIndex = shallowRef('overview')
const lastEvent = shallowRef('')
const items = [
  { index: 'overview', label: '概览', icon: LayoutDashboard },
  { index: 'usage', label: '使用统计', icon: ChartNoAxesColumn },
  {
    index: 'plugins',
    label: '插件',
    icon: Puzzle,
    children: [
      { index: 'installed', label: '已安装', icon: Box },
      { index: 'extensions', label: '扩展页', icon: FileText },
    ],
  },
  {
    index: 'settings',
    label: '系统设置',
    icon: Settings,
    disabled: true,
  },
]
const activeLabel = computed(() => items.flatMap(item => [
  item,
  ...item.children ?? [],
])
  .find(item => item.index === activeIndex.value)
  ?.label ?? '')

function handleSelect(index: string, indexPath: string[]) {
  activeIndex.value = index
  lastEvent.value = `select: ${indexPath.join(' / ')}`
}
</script>

<template>
  <div class="@container overflow-hidden rounded-z-lg bg-z-bg-layout">
    <div class="flex flex-col @md:flex-row">
      <div class="h-130">
        <ZAside
          :width="collapse ? '88px' : 'min(251px, 100cqw)'"
          class="flex relative h-full min-h-0 flex-col overflow-hidden rounded-e-(--z-layout-sider-border-radius) bg-(--z-layout-sider-bg) bg-(image:--z-layout-sider-bg-image) shadow-z-layout-sider motion-safe:transition-[width] duration-z-slow ease-z-enter"
        >
          <div class="mx-4 mt-6 flex h-12 shrink-0 items-center gap-3 motion-safe:transition-transform duration-z-slow ease-z-enter" :class="{ 'translate-x-1.5': collapse }">
            <span class="grid size-11 shrink-0 place-items-center rounded-z bg-z-primary-container text-z-primary-on-container">
              <Box class="size-6" />
            </span>
            <strong class="truncate text-z-lg font-heavy transition-opacity" :class="{ 'opacity-0': collapse }">工作台</strong>
          </div>
          <ZMenu
            class="my-6 w-full flex-1"
            :collapse="collapse"
            :default-active="activeIndex"
            :default-openeds="['plugins']"
            aria-label="示例导航"
            @select="handleSelect"
            @open="index => lastEvent = `open ${index}`"
            @close="index => lastEvent = `close ${index}`"
          >
            <template v-for="item in items" :key="item.index">
              <ZSubMenu v-if="item.children" :index="item.index">
                <template #title>
                  <component :is="item.icon" aria-hidden="true" />
                  <span>{{ item.label }}</span>
                </template>
                <ZMenuItem v-for="child in item.children" :key="child.index" :index="child.index">
                  <component :is="child.icon" aria-hidden="true" />
                  <template #title>
                    {{ child.label }}
                  </template>
                </ZMenuItem>
              </ZSubMenu>
              <ZMenuItem v-else :index="item.index" :disabled="item.disabled">
                <component :is="item.icon" aria-hidden="true" />
                <template #title>
                  {{ item.label }}
                </template>
              </ZMenuItem>
            </template>
          </ZMenu>
          <div class="mb-6 flex justify-end rounded-z bg-z-fill-quaternary p-1 transition-[margin] duration-z-slow ease-z-enter" :class="collapse ? 'mx-5.5' : 'mx-4'">
            <ZIconButton text :aria-label="collapse ? '展开侧边栏' : '收起侧边栏'" @click="collapse = !collapse">
              <PanelLeftOpen v-if="collapse" />
              <PanelLeftClose v-else />
            </ZIconButton>
          </div>
        </ZAside>
      </div>
      <div class="grid min-w-0 flex-1 content-start gap-3 p-5">
        <strong class="text-z-lg">{{ activeLabel }}</strong>
        <output aria-label="菜单事件" class="wrap-break-word font-mono text-z-xs text-z-text-secondary">{{ lastEvent }}</output>
      </div>
    </div>
  </div>
</template>
