<script setup lang="ts">
import { ZCollapse, ZCollapseItem, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const active = shallowRef(['draft'])
const saving = shallowRef(true)
const hint = shallowRef('')

function beforeCollapse(name: string | number) {
  const blocked = name === 'draft' && saving.value && active.value.includes('draft')
  hint.value = blocked ? '请先结束保存，再收起草稿' : ''
  return !blocked
}
</script>

<template>
  <ZCollapse v-model="active" :before-collapse="beforeCollapse">
    <ZCollapseItem name="draft" title="草稿">
      <ZSwitch v-model="saving" label="模拟保存中" @change="hint = ''" />
      <p role="status" class="text-z-sm">
        {{ hint }}
      </p>
    </ZCollapseItem>
    <ZCollapseItem name="log" title="操作记录">
      已创建草稿
    </ZCollapseItem>
  </ZCollapse>
</template>
