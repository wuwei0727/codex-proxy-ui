<script setup lang="ts">
import { ZCheckbox, ZCheckboxGroup } from '@codex-proxy/ui/checkbox'
import { computed, shallowRef } from 'vue'

const fields = ['名称', '执行时间', '处理结果']
const selected = shallowRef(['名称'])
const all = computed({
  get: () => selected.value.length === fields.length,
  set: checked => selected.value = checked
    ? [...fields]
    : [],
})
const partial = computed(() => selected.value.length > 0 && !all.value)
</script>

<template>
  <ZCheckbox v-model="all" :indeterminate="partial" label="全选导出字段" />
  <ZCheckboxGroup v-model="selected" aria-label="导出字段">
    <ZCheckbox v-for="field in fields" :key="field" :value="field" :label="field" />
  </ZCheckboxGroup>
</template>
