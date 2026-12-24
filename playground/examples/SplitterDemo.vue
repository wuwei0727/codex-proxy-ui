<script setup lang="ts">
import { ZSplitter, ZSplitterPanel, ZSwitch } from '@codex-proxy/ui'
import { useElementSize } from '@vueuse/core'
import { ref, useTemplateRef } from 'vue'

const width = ref<number | string>('32%')
const lazy = ref(false)
const { width: directoryWidth } = useElementSize(useTemplateRef('directory'))
const { height: editorHeight } = useElementSize(useTemplateRef('editor'))
</script>

<template>
  <div class="grid w-full gap-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <ZSwitch v-model="lazy" label="松开后调整" />
      <span class="text-z-sm text-z-text-secondary tabular-nums">
        目录宽 {{ Math.round(directoryWidth) }} px · 编辑区高 {{ Math.round(editorHeight) }} px
      </span>
    </div>
    <div class="h-52 overflow-hidden rounded-z bg-z-fill-quaternary">
      <ZSplitter :lazy="lazy">
        <ZSplitterPanel v-model:size="width" min="20%" max="65%" collapsible>
          <div ref="directory" class="grid h-full place-items-center bg-z-primary-container text-z-primary-text">
            目录
          </div>
        </ZSplitterPanel>
        <ZSplitterPanel>
          <ZSplitter layout="vertical" :lazy="lazy">
            <ZSplitterPanel min="48px">
              <div ref="editor" class="grid h-full place-items-center">
                编辑区
              </div>
            </ZSplitterPanel>
            <ZSplitterPanel min="48px">
              <div class="grid h-full place-items-center bg-z-fill-tertiary">
                预览
              </div>
            </ZSplitterPanel>
          </ZSplitter>
        </ZSplitterPanel>
      </ZSplitter>
    </div>
  </div>
</template>
