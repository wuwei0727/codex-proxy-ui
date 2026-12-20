<script setup lang="ts">
import { ZButton } from '@codex-proxy/ui/button'
import { ZPopconfirm } from '@codex-proxy/ui/popconfirm'
import { shallowRef } from 'vue'

const result = shallowRef('')
</script>

<template>
  <div class="flex items-center gap-3">
    <ZPopconfirm
      title="从当前列表移除这一项？" width="220"
      confirm-button-text="移除" cancel-button-text="保留" confirm-button-type="danger"
      @confirm="result = '已移除'" @cancel="result = '已保留'"
    >
      <template #reference>
        <ZButton type="danger" plain>
          移除
        </ZButton>
      </template>
    </ZPopconfirm>
    <span role="status" class="text-z-sm text-z-text-secondary">{{ result }}</span>
  </div>
</template>
