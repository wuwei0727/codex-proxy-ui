<script setup lang="ts">
import { ZButton, ZInput } from '@codex-proxy/ui'
import { computed, shallowRef } from 'vue'

const saved = shallowRef('开发组')
const draft = shallowRef(saved.value)
const name = computed(() => draft.value.trim())
const canSave = computed(() => name.value !== '' && name.value !== saved.value)

function save() {
  if (!canSave.value)
    return
  saved.value = name.value
  draft.value = saved.value
}
</script>

<template>
  <form class="grid gap-3" @submit.prevent="save" @reset.prevent="draft = saved">
    <ZInput v-model="draft" aria-label="分组名称" clearable />
    <div class="flex flex-wrap items-center gap-3">
      <ZButton type="primary" native-type="submit" :disabled="!canSave">
        保存
      </ZButton>
      <ZButton native-type="reset" :disabled="draft === saved">
        还原
      </ZButton>
      <output aria-label="已保存的分组名称" class="min-w-0 wrap-anywhere">当前名称 · {{ saved }}</output>
    </div>
  </form>
</template>
