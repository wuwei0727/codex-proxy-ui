<script setup lang="ts">
import type { ThemePresetId } from '@codex-proxy/ui/theme'
import { ZButton, ZCard, ZInput, ZSegmented } from '@codex-proxy/ui'
import { createTheme, createThemeVars, isThemePresetId, themePresets } from '@codex-proxy/ui/theme'
import { useData } from 'vitepress'
import { computed, shallowRef } from 'vue'

const { isDark } = useData()
const preset = shallowRef<ThemePresetId>('soft')
const query = shallowRef('')
const labels = { default: '默认', soft: '柔光' }
const options = themePresets.map(({ id }) => ({ value: id, label: labels[id] }))
const theme = computed(() => createTheme({
  preset: preset.value,
  scheme: isDark.value ? 'dark' : 'light',
}))

function selectMaterial(value: string) {
  if (isThemePresetId(value))
    preset.value = value
}
</script>

<template>
  <div class="grid w-full gap-4 rounded-z-lg bg-z-bg-layout p-4" :data-theme="theme.scheme" :style="createThemeVars(theme.tokens)">
    <ZSegmented :model-value="preset" :options="options" aria-label="表面材质" @update:model-value="selectMaterial" />
    <ZCard header="搜索预览">
      <div class="flex gap-2">
        <ZInput v-model="query" class="min-w-0 flex-1" aria-label="关键词" placeholder="输入关键词" />
        <ZButton type="primary" @click="query = ''">
          清空
        </ZButton>
      </div>
    </ZCard>
  </div>
</template>
