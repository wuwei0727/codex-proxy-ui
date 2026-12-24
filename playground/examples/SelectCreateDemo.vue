<script setup lang="ts">
import { ZSelect, ZTag } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const labels = shallowRef(['核心', '值班'])
const options = [
  { label: '核心', value: '核心', disabled: true },
  { label: '值班', value: '值班' },
  { label: '测试', value: '测试' },
]
</script>

<template>
  <ZSelect
    v-model="labels"
    :options="options"
    multiple
    filterable
    allow-create
    default-first-option
    :reserve-keyword="false"
    aria-label="账号标签"
    class="w-80 max-w-full"
  >
    <template #tag="{ data, selectDisabled, deleteTag }">
      <ZTag
        v-for="item in data"
        :key="item.value"
        :type="item.isDisabled ? 'default' : 'primary'"
        :closable="!selectDisabled && !item.isDisabled"
        @close="deleteTag($event, item)"
      >
        {{ item.currentLabel }}
      </ZTag>
    </template>
  </ZSelect>
</template>
