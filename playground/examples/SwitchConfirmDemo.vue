<script setup lang="ts">
import { ZConfirmDialog, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const backup = shallowRef(true)
const confirming = shallowRef(false)
let resolveChange: ((allowed: boolean) => void) | undefined

function beforeChange() {
  if (!backup.value)
    return true
  return new Promise<boolean>((resolve) => {
    resolveChange = resolve
    confirming.value = true
  })
}

function finish(allowed: boolean) {
  resolveChange?.(allowed)
  resolveChange = undefined
  confirming.value = false
}
</script>

<template>
  <ZSwitch v-model="backup" label="自动备份" :before-change="beforeChange" />
  <ZConfirmDialog
    v-model="confirming"
    title="关闭自动备份？"
    description="已有备份会保留，后续需要手动备份"
    confirm-text="关闭备份"
    @confirm="finish(true)"
    @close="finish(false)"
  />
</template>
