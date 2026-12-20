<script setup lang="ts">
import { ZRadioGroup, ZSwitch } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const format = shallowRef('csv')
const locked = shallowRef(false)
const formats = [
  { code: 'csv', title: 'CSV' },
  { code: 'json', title: 'JSON' },
  { code: 'xlsx', title: 'Excel', unavailable: true },
]
</script>

<template>
  <ZSwitch v-model="locked" label="锁定导出格式" />
  <ZRadioGroup
    v-model="format"
    type="button"
    aria-label="导出格式"
    :disabled="locked"
    :options="formats"
    :props="{ value: 'code', label: 'title', disabled: 'unavailable' }"
  />
</template>
