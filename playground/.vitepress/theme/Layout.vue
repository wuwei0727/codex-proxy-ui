<script setup lang="ts">
import { ZConfigProvider, ZScrollbar } from '@codex-proxy/ui'
import { zhHans } from '@codex-proxy/ui/locale'
import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import { useMutationObserver } from '@vueuse/core'
import { getScrollOffset, inBrowser, onContentUpdated, useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { onMounted, shallowRef, watchEffect } from 'vue'

const { isDark } = useData()
const outline = shallowRef<HTMLElement | null>(null)

onContentUpdated(() => {
  outline.value = document.querySelector('.docs-site .VPDocAsideOutline')
})

// 首次访问带锚点的页面时，ClientOnly 中的示例会在路由计算滚动位置之后撑高正文。
onMounted(() => {
  const heading = document.querySelector('.docs-site .vp-doc :is(h2, h3):target')
  if (heading) {
    requestAnimationFrame(() => {
      window.scrollBy({ top: heading.getBoundingClientRect().top - getScrollOffset(), behavior: 'instant' })
    })
  }
})

// VitePress 维护当前锚点。仅在章节切换时跟随，避免打断用户手动滚动目录。
useMutationObserver(outline, () => {
  const active = outline.value?.querySelector('.outline-link.active')
  const previous = outline.value?.querySelector('[aria-current="location"]')
  if (active === previous)
    return
  previous?.removeAttribute('aria-current')
  if (active) {
    active.setAttribute('aria-current', 'location')
    active.scrollIntoView({ block: 'nearest' })
  }
  else {
    outline.value?.closest('.aside-container')?.scrollTo({ top: 0 })
  }
}, {
  subtree: true,
  attributeFilter: ['class'],
})

watchEffect(() => {
  if (inBrowser) {
    applyTheme(document.documentElement, createTheme({
      scheme: isDark.value ? 'dark' : 'light',
    }))
  }
})
</script>

<template>
  <ZConfigProvider :locale="zhHans">
    <DefaultTheme.Layout class="docs-site">
      <template #layout-bottom>
        <ZScrollbar target="document" class="docs-page-scrollbar" />
      </template>
      <template #nav-bar-title-after>
        <span class="ui-mark">UI</span>
      </template>
    </DefaultTheme.Layout>
  </ZConfigProvider>
</template>
