<script setup lang="ts">
import { ZScrollbar } from '@codex-proxy/ui'
import { useSidebar } from 'vitepress/theme'
import VPSidebar from '#vitepress-sidebar'

const props = defineProps<{ open: boolean }>()

const { hasSidebar } = useSidebar()

function onNavigate(event: MouseEvent) {
  if (!props.open || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    return
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
  if (!link || link.target || link.pathname !== location.pathname)
    return
  // 默认布局只在路径变化时收起目录。同页锚点也走遮罩的关闭逻辑，释放页面滚动锁。
  link.closest('.docs-site')?.querySelector<HTMLElement>('.VPBackdrop')?.click()
}
</script>

<template>
  <ZScrollbar v-if="hasSidebar" class="docs-sidebar-scrollbar" :class="{ open }" @click.stop>
    <VPSidebar :open="open" @click.capture="onNavigate">
      <template #sidebar-nav-before>
        <slot name="sidebar-nav-before" />
      </template>
      <template #sidebar-nav-after>
        <slot name="sidebar-nav-after" />
      </template>
    </VPSidebar>
  </ZScrollbar>
</template>

<style scoped>
/* 外层负责滚动和抽屉定位，菜单渲染、折叠与页面锁定沿用 VitePress。 */
.docs-sidebar-scrollbar {
  position: fixed;
  top: var(--vp-layout-top-height, 0px);
  bottom: 0;
  left: 0;
  z-index: var(--vp-z-index-sidebar);
  width: calc(100vw - 64px);
  max-width: 320px;
  height: auto;
  background: var(--vp-sidebar-bg-color);
  box-shadow: var(--vp-c-shadow-3);
  visibility: hidden;
  opacity: 0;
  transform: translateX(-100%);
  transition-property: visibility, opacity, transform;
  transition-duration: var(--z-motion-slow);
  transition-timing-function: var(--z-ease-leave);
}

.docs-sidebar-scrollbar.open {
  transition-timing-function: var(--z-ease-enter);
  visibility: visible;
  opacity: 1;
  transform: translateX(0);
}

.docs-sidebar-scrollbar > :deep(:first-child) {
  overscroll-behavior: contain;
}

.docs-sidebar-scrollbar :deep(.VPSidebar) {
  position: static;
  width: 100%;
  max-width: none;
  overflow: visible;
  opacity: 1;
  box-shadow: none;
  transform: none;
  transition: none;
}

@media (min-width: 960px) {
  .docs-sidebar-scrollbar {
    top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px));
    width: var(--vp-sidebar-width);
    max-width: none;
    box-shadow: none;
    visibility: visible;
    opacity: 1;
    transform: none;
  }
}
</style>
