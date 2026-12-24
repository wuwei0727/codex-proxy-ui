<script setup lang="ts">
import { ZSwitch, ZTabPane, ZTabs } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const locked = shallowRef(true)
const hint = shallowRef('')

function beforeLeave() {
  hint.value = locked.value ? '请先解除编辑锁定' : ''
  return !locked.value
}
</script>

<template>
  <ZTabs tab-position="left" :before-leave="beforeLeave" aria-label="编辑区域">
    <ZTabPane label="编辑" name="edit">
      <ZSwitch v-model="locked" label="锁定编辑" @change="hint = ''" />
      <p role="status" class="text-z-sm">
        {{ hint }}
      </p>
    </ZTabPane>
    <ZTabPane label="预览" name="preview">
      草稿预览
    </ZTabPane>
  </ZTabs>
</template>
