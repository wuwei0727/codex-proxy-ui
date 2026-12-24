<script setup lang="ts">
import { ZButton, ZCheckbox, ZConfirmDialog } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const checked = shallowRef(false)
const version = shallowRef(1)

function replace() {
  version.value++
  open.value = false
}
</script>

<template>
  <div class="demo-row">
    <ZButton @click="open = true">
      覆盖配置
    </ZButton>
    <output aria-label="配置版本">当前版本 v{{ version }}</output>
  </div>
  <ZConfirmDialog
    v-model="open"
    title="覆盖当前配置？"
    description="未备份的更改将丢失"
    confirm-text="覆盖"
    destructive
    :confirm-disabled="!checked"
    @confirm="replace"
    @closed="checked = false"
  >
    <ZCheckbox v-model="checked">
      已备份当前配置
    </ZCheckbox>
  </ZConfirmDialog>
</template>
