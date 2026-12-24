<script setup lang="ts">
import { ZButton, ZDrawer, ZInput } from '@codex-proxy/ui'
import { shallowRef } from 'vue'

const open = shallowRef(false)
const note = shallowRef('')
const warning = shallowRef(false)

function beforeClose(done: (cancel?: boolean) => void) {
  warning.value = Boolean(note.value.trim())
  done(warning.value)
}

function reset() {
  note.value = ''
  warning.value = false
}
</script>

<template>
  <ZButton class="justify-self-start" @click="open = true">
    起草备注
  </ZButton>
  <ZDrawer
    v-model="open" title="起草备注" :size="380" append-to-body
    :before-close="beforeClose" @closed="reset"
  >
    <ZInput v-model="note" clearable aria-label="备注" placeholder="输入文字后按 Esc" />
    <p v-if="warning" role="alert" class="mt-3 text-z-sm text-z-warning-text">
      还有未保存的备注。可继续编辑，或放弃草稿。
    </p>
    <template #footer>
      <ZButton type="danger" plain @click="open = false">
        放弃草稿
      </ZButton>
    </template>
  </ZDrawer>
</template>
