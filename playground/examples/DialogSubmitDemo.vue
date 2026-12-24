<script setup lang="ts">
import { ZButton, ZDialog, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const pending = shallowRef(false)
const fail = shallowRef(true)
const result = shallowRef('')

async function submit() {
  if (pending.value)
    return
  pending.value = true
  result.value = ''
  try {
    await new Promise(resolve => setTimeout(resolve, 1200))
    if (fail.value) {
      result.value = '连接超时，关闭模拟失败后可重试'
      return
    }
    result.value = '连接成功'
    open.value = false
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="demo-row">
    <ZButton @click="open = true">
      测试连接
    </ZButton>
    <output v-if="!open" aria-label="连接结果">{{ result }}</output>
  </div>
  <ZDialog
    v-model="open"
    title="测试连接"
    :show-close="!pending"
    :close-on-click-modal="!pending"
    :close-on-press-escape="!pending"
  >
    <ZSwitch v-model="fail" label="模拟失败" :disabled="pending" />
    <p role="status" class="mt-2 text-z-sm">
      {{ pending ? '正在检查连接…' : result }}
    </p>
    <template #footer>
      <ZButton :disabled="pending" @click="open = false">
        取消
      </ZButton>
      <ZButton type="primary" :loading="pending" @click="submit">
        连接
      </ZButton>
    </template>
  </ZDialog>
</template>
