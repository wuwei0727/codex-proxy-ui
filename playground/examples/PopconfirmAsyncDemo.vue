<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZPopconfirm } from '@codex-proxy/ui/popconfirm'
import { shallowRef } from 'vue'

const visible = shallowRef(false)
const saving = shallowRef(false)
const result = shallowRef('')
const retried = shallowRef(false)

function changeVisibility(value: boolean) {
  if (saving.value)
    return
  visible.value = value
  if (value)
    retried.value = false
}

async function save(event: MouseEvent, confirm: (event: MouseEvent) => void) {
  if (saving.value)
    return
  saving.value = true
  result.value = ''
  try {
    // 用短延时模拟保存请求
    await new Promise(resolve => window.setTimeout(resolve, 1000))
    if (!retried.value) {
      retried.value = true
      return
    }
  }
  finally {
    saving.value = false
  }
  confirm(event)
}
</script>

<template>
  <div class="flex items-center gap-3">
    <ZPopconfirm
      :visible="visible" title="应用这份配置？" width="220" :hide-after="0"
      @update:visible="changeVisibility" @confirm="result = '已应用'"
    >
      <template #reference>
        <ZButton>应用配置</ZButton>
      </template>
      <template #actions="{ confirm, cancel }">
        <span v-if="retried && !saving" role="alert" class="text-z-xs text-z-error-text">超时，请重试</span>
        <ZButton text size="small" :disabled="saving" @click="cancel">
          取消
        </ZButton>
        <ZButton type="primary" size="small" :loading="saving" @click="save($event, confirm)">
          {{ retried ? '重试' : '应用' }}
        </ZButton>
      </template>
    </ZPopconfirm>
    <span role="status" class="text-z-sm text-z-text-secondary">{{ result }}</span>
  </div>
</template>
