<script setup lang="ts">
import type { DropdownCommand } from '@codex-proxy/ui/dropdown'
import { ZButton } from '@codex-proxy/ui/button'
import { ZDropdown, ZDropdownItem, ZDropdownMenu } from '@codex-proxy/ui/dropdown'
import { ChevronDown, Copy, Pencil, Trash2 } from '@lucide/vue'
import { shallowRef } from 'vue'

const action = shallowRef('尚未操作')

function select(command: DropdownCommand) {
  action.value = String(command)
}
</script>

<template>
  <ZDropdown @command="select">
    <ZButton :icon="ChevronDown" icon-position="right">
      更多操作
    </ZButton>
    <template #dropdown>
      <ZDropdownMenu>
        <ZDropdownItem :icon="Pencil" command="编辑">
          编辑
        </ZDropdownItem>
        <ZDropdownItem :icon="Copy" command="复制" disabled>
          复制
        </ZDropdownItem>
        <ZDropdownItem command="移除" divided>
          <template #icon>
            <Trash2 class="size-3.5" aria-hidden="true" />
          </template>
          移除
        </ZDropdownItem>
      </ZDropdownMenu>
    </template>
  </ZDropdown>
  <output aria-label="当前操作">{{ action }}</output>
</template>
