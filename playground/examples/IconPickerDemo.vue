<script setup lang="ts">
import { ZIconPicker } from '@codex-proxy/ui'
import { Circle, Cloud, Folder, Heart, Moon, Square, Star, Sun } from '@lucide/vue'
import { shallowRef } from 'vue'

const value = shallowRef<string>()
const options = [
  { value: 'circle', label: '圆形', icon: Circle },
  { value: 'square', label: '方形', icon: Square },
  { value: 'star', label: '星星', icon: Star },
  { value: 'heart', label: '爱心', icon: Heart },
  { value: 'cloud', label: '云朵', icon: Cloud },
  { value: 'sun', label: '太阳', icon: Sun },
  { value: 'moon', label: '月亮', icon: Moon },
  {
    value: 'folder',
    label: '文件夹',
    icon: Folder,
    disabled: true,
  },
]
</script>

<template>
  <ZIconPicker v-model="value" :options="options" clearable aria-label="图标" class="w-72 max-w-full" />
  <output aria-label="图标标识" class="demo-value">图标标识 · {{ value ?? '未选择' }}</output>
</template>
