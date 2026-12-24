<script setup lang="ts">
import type { UploadProps, UploadRequestHandler, UploadUserFile } from '@codex-proxy/ui/upload'
import { ZImageViewer } from '@codex-proxy/ui/image-viewer'
import { ZUpload } from '@codex-proxy/ui/upload'
import { shallowRef } from 'vue'

const files = shallowRef<UploadUserFile[]>([
  { name: 'logo.svg', url: `${import.meta.env.BASE_URL}logo.svg` },
])
const preview = shallowRef<string>()
const message = shallowRef('')
const check: UploadProps['beforeUpload'] = (file) => {
  message.value = file.type.startsWith('image/')
    ? ''
    : '请选择图片'
  return !message.value
}

const simulate: UploadRequestHandler = async ({ file }) => {
  if (file.size > 1024 * 1024)
    throw new Error('图片超过 1 MiB')
  return { name: file.name }
}
</script>

<template>
  <ZUpload
    v-model:file-list="files"
    accept="image/*"
    list-type="picture-card"
    :before-upload="check"
    :http-request="simulate"
    :on-preview="file => preview = file.url"
    :on-error="error => message = error.message"
  >
    <template #tip>
      <span v-if="message" role="alert" class="text-z-error-text">{{ message }}</span>
      <span v-else>仅限图片，单张不超过 1 MiB</span>
    </template>
  </ZUpload>
  <ZImageViewer v-if="preview" :url-list="[preview]" teleported hide-on-click-modal @close="preview = undefined" />
</template>
