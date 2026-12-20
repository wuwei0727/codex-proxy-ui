<script setup lang="ts">
import type { DrawerDirection } from '@codex-proxy/ui/drawer'
import { ZButton } from '@codex-proxy/ui/button'
import { ZDrawer } from '@codex-proxy/ui/drawer'
import { ZSwitch } from '@codex-proxy/ui/switch'
import { shallowRef } from 'vue'

const sides = [
  { direction: 'ltr', label: '从左侧打开' },
  { direction: 'rtl', label: '从右侧打开' },
  { direction: 'ttb', label: '从顶部打开' },
  { direction: 'btt', label: '从底部打开' },
] as const
const direction = shallowRef<DrawerDirection>('rtl')
const open = shallowRef(false)
const enabled = shallowRef(true)
const draft = shallowRef(false)

function edit(side: DrawerDirection) {
  direction.value = side
  draft.value = enabled.value
  open.value = true
}

function save() {
  enabled.value = draft.value
  open.value = false
}
</script>

<template>
  <div class="demo-row">
    <ZButton v-for="side in sides" :key="side.direction" @click="edit(side.direction)">
      {{ side.label }}
    </ZButton>
    <output aria-label="更新通知状态">更新通知已{{ enabled ? '开启' : '关闭' }}</output>
  </div>
  <ZDrawer v-model="open" :direction="direction" :size="360" append-to-body title="通知设置">
    <ZSwitch v-model="draft" label="接收更新通知" />
    <template #footer>
      <ZButton @click="open = false">
        取消
      </ZButton>
      <ZButton type="primary" @click="save">
        保存
      </ZButton>
    </template>
  </ZDrawer>
</template>
