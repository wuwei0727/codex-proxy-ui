<script setup lang="ts">
import type { UploadInstance, UploadUserFile } from '@codex-proxy/ui/upload'
import { ZButton } from '@codex-proxy/ui/button'
import { genFileId, ZUpload } from '@codex-proxy/ui/upload'
import { ref, useTemplateRef } from 'vue'

const picker = useTemplateRef<UploadInstance>('picker')
const files = ref<UploadUserFile[]>([])

function replace(selected: File[]) {
  const file = selected[0]
  if (file) {
    picker.value?.clearFiles()
    picker.value?.handleStart(Object.assign(file, {
      uid: genFileId(),
    }))
  }
}
</script>

<template>
  <ZUpload ref="picker" v-model:file-list="files" :limit="1" :auto-upload="false" :on-exceed="replace">
    <template #trigger>
      <ZButton type="primary">
        {{ files.length ? '替换文件' : '选择文件' }}
      </ZButton>
    </template>
    <ZButton :disabled="!files.length" @click="picker?.clearFiles()">
      清空
    </ZButton>
    <template #tip>
      仅保留最后选择的文件
    </template>
  </ZUpload>
</template>
