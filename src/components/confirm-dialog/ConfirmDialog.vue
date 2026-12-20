<script setup lang="ts">
import { useLocale } from '../../locale/context'
import { useNamespace } from '../../shared/composables/useNamespace'
import Button from '../button/Button.vue'
import Dialog from '../dialog/Dialog.vue'

const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    destructive?: boolean
    destroyOnClose?: boolean
    confirmText?: string
    cancelText?: string
    loading?: boolean
    confirmDisabled?: boolean
  }>(),
  {
    destructive: false,
    loading: false,
    confirmDisabled: false,
  },
)
const emit = defineEmits<{
  confirm: []
  cancel: []
  open: []
  opened: []
  close: []
  closed: []
}>()
const ns = useNamespace('confirm-dialog')
const locale = useLocale()

const open = defineModel<boolean>({ default: false })
function handleCancel(close: () => Promise<void>) {
  if (props.loading)
    return
  void close()
  emit('cancel')
}

function handleConfirm() {
  if (props.loading || props.confirmDisabled)
    return
  emit('confirm')
}
</script>

<template>
  <Dialog
    v-model="open"
    :class="[ns.b(), ns.is('destructive', destructive), ns.is('loading', loading)]"
    :title="title"
    :description="description"
    width="28rem"
    :type="destructive ? 'danger' : 'warning'"
    role="alertdialog"
    :destroy-on-close="destroyOnClose"
    :show-close="!loading"
    :close-on-click-modal="!loading"
    :close-on-press-escape="!loading"
    @open="emit('open')"
    @opened="emit('opened')"
    @close="emit('close')"
    @closed="emit('closed')"
  >
    <template v-if="$slots.default" #default>
      <div :class="ns.e('content')" class="text-z-lg leading-[1.55] font-emphasis text-z-text-secondary">
        <slot />
      </div>
    </template>

    <template #footer="{ close }">
      <Button :class="ns.e('cancel')" :disabled="loading" @click="handleCancel(close)">
        {{ cancelText ?? locale.common.cancel }}
      </Button>
      <Button
        :class="ns.e('confirm')"
        :type="destructive ? 'danger' : 'primary'" :plain="destructive"
        :loading="loading"
        :disabled="confirmDisabled"
        @click="handleConfirm"
      >
        {{ confirmText ?? locale.common.confirm }}
      </Button>
    </template>
  </Dialog>
</template>
