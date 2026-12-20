<script setup lang="ts">
import type { TabPaneName } from '@codex-proxy/ui/tabs'
import { ZTabPane, ZTabs } from '@codex-proxy/ui/tabs'
import { ref, shallowRef } from 'vue'

const active = shallowRef(1)
const drafts = ref([1, 2])
let nextId = 3

function add() {
  const id = nextId++
  drafts.value.push(id)
  active.value = id
}

function remove(name: TabPaneName) {
  if (typeof name !== 'number' || drafts.value.length === 1)
    return
  const index = drafts.value.indexOf(name)
  if (index < 0)
    return
  drafts.value.splice(index, 1)
  if (active.value === name)
    active.value = drafts.value[index] ?? drafts.value[index - 1]!
}
</script>

<template>
  <ZTabs
    v-model="active" type="card" aria-label="草稿"
    addable :closable="drafts.length > 1"
    @tab-add="add" @tab-remove="remove"
  >
    <ZTabPane v-for="id in drafts" :key="id" :name="id" :label="`草稿 ${id}`">
      当前草稿 {{ id }}，共 {{ drafts.length }} 份
    </ZTabPane>
  </ZTabs>
</template>
