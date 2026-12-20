<script setup lang="ts">
import type { ThemeColorPresetId, ThemePresetId } from '@codex-proxy/ui/theme'
import { ZSegmented } from '@codex-proxy/ui'
import { createTheme, createThemeVars, defaultThemeColorId, isThemePresetId, resolveThemeProfile } from '@codex-proxy/ui/theme'
import { Palette, PanelsTopLeft, Sparkles } from '@lucide/vue'
import { useMounted } from '@vueuse/core'
import { useData, withBase } from 'vitepress'
import { computed, shallowRef } from 'vue'
import ThemeScenes from '../../examples/ThemeScenes.vue'
import UsageDemo from '../../examples/UsageDemo.vue'

const { isDark } = useData()
const mounted = useMounted()
const color = shallowRef<ThemeColorPresetId>(defaultThemeColorId)
const preset = shallowRef<ThemePresetId>('soft')
const materials = [
  { label: '默认', value: 'default', icon: PanelsTopLeft },
  { label: '柔光', value: 'soft', icon: Sparkles },
]
const preview = computed(() => createTheme({
  scheme: mounted.value && isDark.value
    ? 'dark'
    : 'light',
  colorId: color.value,
  customization: resolveThemeProfile(color.value).customization,
  preset: preset.value,
}))
const previewVars = computed(() => createThemeVars(preview.value.tokens))

function changeMaterial(value: string) {
  if (isThemePresetId(value))
    preset.value = value
}
</script>

<template>
  <section class="showcase home-width" aria-labelledby="themes-title">
    <header class="section-heading">
      <div class="flex items-center gap-4 max-[540px]:w-full max-[540px]:justify-between">
        <h2 id="themes-title">
          主题画廊
        </h2>
        <a class="inline-flex items-center gap-1.5 rounded-z bg-z-primary-container px-3 py-1.5 text-sm font-medium text-z-primary-on-container hover:bg-z-primary-container-hover" :href="withBase(`/theme-editor/?color=${color}&preset=${preset}`)">
          <Palette :size="16" aria-hidden="true" />自定义主题
        </a>
      </div>
      <ThemeScenes v-model="color" />
      <ZSegmented :model-value="preset" :options="materials" aria-label="预览材质" @update:model-value="changeMaterial" />
    </header>
    <UsageDemo :style="previewVars" :data-theme="preview.scheme" />
  </section>
</template>

<style scoped>
.showcase {
  --space: clamp(20px, 3.5svh, 36px);
  padding-block: clamp(24px, 5svh, 64px) clamp(36px, 7svh, 84px);
  scroll-margin-top: var(--vp-nav-height);
}

.showcase .section-heading {
  margin-bottom: var(--space);
  gap: 16px 28px;
}

@media (max-height: 780px) and (min-width: 900px) {
  .showcase {
    --space: 20px;
    padding-block: 24px 32px;
  }
}

@media (max-width: 899px) {
  .showcase {
    --space: 16px;
    padding-block: 20px 32px;
  }

  .showcase .section-heading {
    gap: 14px;
  }
}

@media (max-width: 540px) {
  .showcase .section-heading {
    gap: 8px;
  }

  .showcase .section-heading h2 {
    font-size: 24px;
  }
}
</style>
