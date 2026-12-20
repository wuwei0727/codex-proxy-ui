<script setup lang="ts">
import { ZMenuItem } from '@codex-proxy/ui/menu-item'
import { Archive, ArchiveRestore, Star, StarOff } from '@lucide/vue'
import { shallowRef } from 'vue'

const starred = shallowRef(false)
const archived = shallowRef(false)
const saving = shallowRef(false)

async function toggleArchive() {
  saving.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  archived.value = !archived.value
  saving.value = false
}
</script>

<template>
  <div class="w-full max-w-64">
    <output aria-label="简报状态" class="mb-2 block px-3 text-z-text-secondary">每周简报 · {{ archived ? '已归档' : starred ? '已加星标' : '收件箱' }}</output>
    <ZMenuItem :disabled="archived || saving" @click="starred = !starred">
      <template #icon>
        <StarOff v-if="starred" :size="14" />
        <Star v-else :size="14" />
      </template>
      {{ starred ? '取消星标' : '添加星标' }}
    </ZMenuItem>
    <ZMenuItem :type="archived ? 'default' : 'danger'" :loading="saving" @click="toggleArchive">
      <template #icon>
        <ArchiveRestore v-if="archived" :size="14" />
        <Archive v-else :size="14" />
      </template>
      {{ archived ? '移回收件箱' : '归档' }}
    </ZMenuItem>
  </div>
</template>
