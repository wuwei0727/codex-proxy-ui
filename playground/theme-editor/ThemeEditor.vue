<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui'
import { isThemeColorId, isThemePresetId, resolveThemeProfile } from '@codex-proxy/ui/theme'
import { createThemeEditorDraft, ZThemeEditor } from '@codex-proxy/ui/theme-editor'
import { CodeXml } from '@lucide/vue'
import { useData } from 'vitepress'
import { shallowRef } from 'vue'
import ExportTheme from './ExportTheme.vue'
import ThemePreview from './ThemePreview.vue'

const { isDark } = useData()
const params = new URLSearchParams(location.search)
const color = params.get('color')
const preset = params.get('preset')
const baseline = createThemeEditorDraft()
baseline.mode = isDark.value ? 'dark' : 'light'
if (isThemeColorId(color) && color !== 'custom') {
  baseline.color = color
  baseline.customization = resolveThemeProfile(color).customization
}
if (isThemePresetId(preset))
  baseline.preset = preset

const draft = shallowRef(baseline)
const exporting = shallowRef(false)
</script>

<template>
  <main class="vp-raw mx-auto max-w-[1920px] bg-z-bg-layout px-[clamp(16px,2.5vw,56px)] py-6 max-[860px]:p-3 h-[calc(100dvh-var(--vp-nav-height))] min-h-137">
    <ZThemeEditor
      v-model="draft"
      class="h-full"
      description="自定义组件库主题"
      :baseline="baseline"
      :board-width="1440"
      :board-height="910"
    >
      <template #status="{ count }">
        {{ count }} 处修改
      </template>
      <template #actions="{ options }">
        <ZButton size="small" type="primary" :icon="CodeXml" @click="exporting = true">
          导出代码
        </ZButton>
        <ExportTheme v-model="exporting" :options="options" :system="draft.mode === 'system'" />
      </template>
      <template #preview="{ scene, theme }">
        <ThemePreview :scene="scene" :tokens="theme.tokens" />
      </template>
    </ZThemeEditor>
  </main>
</template>
