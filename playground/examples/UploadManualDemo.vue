<script setup lang="ts">
import type { UploadInstance, UploadRequestHandler, UploadUserFile } from '@codex-proxy/ui/upload'
import { ZButton } from '@codex-proxy/ui/button'
import { ZUpload } from '@codex-proxy/ui/upload'
import { computed, ref, useTemplateRef } from 'vue'

const upload = useTemplateRef<UploadInstance>('upload')
const files = ref<UploadUserFile[]>([])
const ready = computed(() => files.value.some(file => file.status === 'ready'))
const active = computed(() => files.value.some(file => file.status === 'uploading'))

// 用本地计时器模拟上传，取消时停止进度更新。
const simulate: UploadRequestHandler = ({ file, onProgress, onSuccess }) => {
  const request = new XMLHttpRequest()
  let percent = 0
  const timer = setInterval(() => {
    percent += 5
    onProgress(Object.assign(new ProgressEvent('progress'), { percent }))
    if (percent === 100) {
      clearInterval(timer)
      onSuccess({ name: file.name })
    }
  }, 150)
  request.abort = () => clearInterval(timer)
  return request
}
</script>

<template>
  <ZUpload ref="upload" v-model:file-list="files" drag multiple :limit="3" :auto-upload="false" :http-request="simulate">
    <template #tip>
      最多选择 3 个文件
    </template>
  </ZUpload>
  <div class="demo-row">
    <ZButton type="primary" :disabled="!ready" @click="upload?.submit()">
      开始上传
    </ZButton>
    <ZButton :disabled="!active" @click="upload?.abort()">
      全部取消
    </ZButton>
  </div>
</template>
