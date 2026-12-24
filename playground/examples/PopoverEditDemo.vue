<script setup lang="ts">
import { ZButton, ZPopover, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const subscribed = shallowRef(true)
const draft = shallowRef(true)

function apply() {
  subscribed.value = draft.value
  open.value = false
}
</script>

<template>
  <div class="demo-row">
    <ZPopover v-model="open" role="dialog" aria-label="订阅设置" placement="bottom-start" @open="draft = subscribed">
      <template #reference>
        <ZButton>订阅设置</ZButton>
      </template>
      <template #default="{ close }">
        <div class="grid gap-4 p-4">
          <ZSwitch v-model="draft" label="接收每周汇总" />
          <div class="flex justify-end gap-2">
            <ZButton size="small" @click="close">
              取消
            </ZButton>
            <ZButton size="small" type="primary" @click="apply">
              应用
            </ZButton>
          </div>
        </div>
      </template>
    </ZPopover>
    <output aria-label="订阅状态">每周汇总已{{ subscribed ? '开启' : '关闭' }}</output>
  </div>
</template>
