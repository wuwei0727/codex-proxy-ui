<script setup lang="ts">
import { ZButton, ZDialog, ZInput } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const name = shallowRef('生产环境')
const draft = shallowRef('')

function edit() {
  draft.value = name.value
  open.value = true
}

function save() {
  if (!draft.value.trim())
    return
  name.value = draft.value.trim()
  open.value = false
}
</script>

<template>
  <div class="demo-row">
    <ZButton @click="edit">
      编辑名称
    </ZButton>
    <output aria-label="当前分组">当前分组 · {{ name }}</output>
  </div>
  <ZDialog v-model="open" title="编辑分组名称" :width="420">
    <ZInput v-model="draft" aria-label="分组名称" clearable @keydown.enter.prevent="save" />
    <template #footer>
      <ZButton @click="open = false">
        取消
      </ZButton>
      <ZButton type="primary" :disabled="!draft.trim()" @click="save">
        保存
      </ZButton>
    </template>
  </ZDialog>
</template>
