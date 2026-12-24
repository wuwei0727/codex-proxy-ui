<script setup lang="ts">
import type { DropdownCommand } from '@codex-proxy/ui/dropdown'
import { ZButton } from '@codex-proxy/ui/button'
import { ZDropdown, ZDropdownItem, ZDropdownMenu } from '@codex-proxy/ui/dropdown'
import { ChevronDown, ClipboardPaste, Copy, Redo2, Undo2 } from '@lucide/vue'
import { shallowRef } from 'vue'

const groups = [
  {
    label: '历史记录',
    items: [
      { label: '撤销', icon: Undo2, shortcut: '⌘Z' },
      {
        label: '重做',
        icon: Redo2,
        shortcut: '⇧⌘Z',
        disabled: true,
      },
    ],
  },
  {
    label: '剪贴板',
    items: [
      { label: '复制', icon: Copy, shortcut: '⌘C' },
      { label: '粘贴', icon: ClipboardPaste, shortcut: '⌘V' },
    ],
  },
]
const action = shallowRef('尚未操作')

function select(command: DropdownCommand) {
  action.value = String(command)
}
</script>

<template>
  <ZDropdown trigger="click" :hide-on-click="false" @command="select">
    <ZButton :icon="ChevronDown" icon-position="right">
      编辑
    </ZButton>
    <template #dropdown>
      <ZDropdownMenu class="w-48 p-1.5">
        <div v-for="group in groups" :key="group.label" role="group" :aria-label="group.label">
          <div class="px-3 py-1.5 text-z-xs font-emphasis text-z-text-secondary" aria-hidden="true">
            {{ group.label }}
          </div>
          <ZDropdownItem
            v-for="item in group.items" :key="item.label"
            :command="item.label" :icon="item.icon" :disabled="item.disabled"
          >
            <span class="flex items-center justify-between gap-4">
              {{ item.label }}
              <kbd class="font-sans text-z-xs font-normal" :class="{ 'text-z-text-secondary': !item.disabled }">{{ item.shortcut }}</kbd>
            </span>
          </ZDropdownItem>
        </div>
      </ZDropdownMenu>
    </template>
  </ZDropdown>
  <output aria-label="当前操作">{{ action }}</output>
</template>
