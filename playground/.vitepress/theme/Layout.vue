<script setup lang="ts">
import { ZConfigProvider, ZScrollbar } from '@codex-proxy/ui'
import { zhHans } from '@codex-proxy/ui/locale'
import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import { inBrowser, useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { watchEffect } from 'vue'

const { isDark } = useData()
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
