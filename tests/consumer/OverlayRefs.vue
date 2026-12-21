<script setup lang="ts">
import { ZPopover, ZTooltip } from '@codex-proxy/ui'
import { ZDropdown } from '@codex-proxy/ui/dropdown'
import { ZPopconfirm } from '@codex-proxy/ui/popconfirm'
import { useTemplateRef } from 'vue'

const tooltip = useTemplateRef('tooltip')
const popconfirm = useTemplateRef('popconfirm')
const popover = useTemplateRef('popover')
const dropdown = useTemplateRef('dropdown')
</script>

<template>
  <ZTooltip ref="tooltip" content="Tooltip" @click.capture="tooltip?.hide()">
    <button type="button" @click="tooltip?.popperRef?.updatePosition()">
      Tooltip
    </button>
  </ZTooltip>
  <ZPopconfirm ref="popconfirm" title="Confirm" @confirm="popconfirm?.popperRef?.close()">
    <template #reference>
      <button type="button">
        Confirm
      </button>
    </template>
  </ZPopconfirm>
  <ZPopover ref="popover" popper-class="panel" @open="popover?.updatePosition()">
    Popover
  </ZPopover>
  <ZDropdown ref="dropdown">
    <button type="button" @click="dropdown?.handleClose()">
      Dropdown
    </button>
  </ZDropdown>
</template>
