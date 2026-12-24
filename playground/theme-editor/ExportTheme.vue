<script setup lang="ts">
import type { ThemeOptions } from '@codex-proxy/ui/theme'
import { ZButton, ZDialog } from '@codex-proxy/ui'
import { Check, Copy, Download } from '@lucide/vue'
import { useClipboard } from '@vueuse/core'
import { computed, shallowRef } from 'vue'

const props = defineProps<{ options: ThemeOptions, system: boolean }>()
const open = defineModel<boolean>({ required: true })
const code = computed(() => {
  const { scheme, ...settings } = props.options
  if (!Object.keys(settings.customization ?? {}).length)
    delete settings.customization

  const imports = `import { applyTheme, createTheme } from '@codex-proxy/ui/theme'
import '@codex-proxy/ui/styles.css'`

  if (!props.system) {
    return `${imports}

const theme = createTheme(${JSON.stringify({ scheme, ...settings }, null, 2)})
applyTheme(document.documentElement, theme)
`
  }

  return `${imports}

const options = ${JSON.stringify(settings, null, 2)} as const
const media = window.matchMedia('(prefers-color-scheme: dark)')

function syncTheme() {
  const scheme = media.matches ? 'dark' : 'light'
  applyTheme(document.documentElement, createTheme({ ...options, scheme }))
}

syncTheme()
media.addEventListener('change', syncTheme)
`
})
const { copy, copied } = useClipboard({ source: code, legacy: true })
const failed = shallowRef(false)

async function copyCode() {
  failed.value = false
  try {
    await copy()
  }
  catch {
    failed.value = true
  }
}

function download() {
  const url = URL.createObjectURL(new Blob([code.value], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'theme.ts'
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <ZDialog v-model="open" title="导出主题" description="将以下 TypeScript 代码放在应用的客户端入口。" width="42rem">
    <pre class="z-scrollbar max-h-[50dvh] overflow-auto rounded-z bg-z-bg-layout p-4 text-xs leading-5 select-text"><code>{{ code }}</code></pre>
    <p v-if="failed" role="alert" class="mt-2 text-z-error">
      无法访问剪贴板，请选中代码手动复制。
    </p>
    <template #footer>
      <ZButton :icon="Download" @click="download">
        下载 theme.ts
      </ZButton>
      <ZButton type="primary" :icon="copied ? Check : Copy" @click="copyCode">
        {{ copied ? '已复制' : '复制代码' }}
      </ZButton>
    </template>
  </ZDialog>
</template>
