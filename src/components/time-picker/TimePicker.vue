<script setup lang="ts">
import type { TimePickerEmits, TimePickerInstance, TimePickerProps, TimePickerValue } from './types'
import { CircleX, Clock } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, provide, useAttrs, useTemplateRef } from 'vue'
import { useLocale } from '../../locale/context'
import TimeColumn from '../../shared/components/TimeColumn.vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { clearButtonClass, getInputClasses, inputFieldClass } from '../../shared/styles/input'
import { isComposingKey } from '../../shared/utils/keyboard'
import Button from '../button/Button.vue'
import { formFieldKey } from '../form/context'
import Popover from '../popover/Popover.vue'
import { useTimePicker } from './composables/useTimePicker'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<TimePickerProps>(), {
  format: 'HH:mm:ss',
  placeholder: '',
  disabled: undefined,
  editable: true,
  clearable: true,
  automaticDropdown: true,
  saveOnBlur: true,
  valueOnClear: undefined,
  validateEvent: true,
  teleported: true,
  placement: 'bottom',
})
const emit = defineEmits<TimePickerEmits>()
const model = defineModel<TimePickerValue>({ default: '' })
const locale = useLocale()
const attrs = useAttrs()
const ns = useNamespace('time-picker')
const componentSize = useComponentSize(() => props.size)
const { controlId, invalid, describedBy, ariaRequired, required, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
provide(formFieldKey, null)
const { disabled, blocked, open, displayed, draft, columns, canConfirm, canClear, handleOpen, handleClose, edit, select, apply, clear } = useTimePicker(props, model, emit, () => validate('change'))
const inputRoot = useTemplateRef<HTMLElement>('inputRoot')
const input = useTemplateRef<HTMLInputElement>('input')
const panel = useTemplateRef<HTMLElement>('panel')
const controlLabel = computed(() => typeof attrs['aria-label'] === 'string'
  ? attrs['aria-label']
  : locale.value.datePicker.time)
const labels = computed(() => new Intl.DisplayNames(locale.value.name, { type: 'dateTimeField' }))

function focus() {
  input.value?.focus({ preventScroll: true })
}
function blur() {
  input.value?.blur()
}
defineExpose<TimePickerInstance>({ focus, blur, handleOpen, handleClose })

useEventListener(inputRoot, 'click', (event) => {
  event.stopPropagation()
  focus()
  handleOpen()
})

function onFocus(event: FocusEvent) {
  emit('focus', event)
  if (props.automaticDropdown && !panel.value?.contains(event.relatedTarget as Node | null))
    handleOpen()
}

function leave(event: FocusEvent) {
  const target = event.relatedTarget as Node | null
  if (inputRoot.value?.contains(target) || panel.value?.contains(target))
    return
  apply(true)
  emit('blur', event)
  validate('blur')
}

function focusColumn(index: number) {
  panel.value?.querySelectorAll<HTMLElement>('[role=listbox]')[index]?.focus({ preventScroll: true })
}

function keydown(event: KeyboardEvent) {
  if (blocked.value || isComposingKey(event))
    return
  const { key } = event
  if (key === 'Escape' && (open.value || draft.value !== undefined)) {
    event.preventDefault()
    event.stopPropagation()
    handleClose()
    return
  }
  if (event.target === input.value) {
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      handleOpen()
      void nextTick(() => focusColumn(0))
    }
    else if (key === 'Enter') {
      event.preventDefault()
      if (open.value || draft.value !== undefined)
        apply()
      else handleOpen()
    }
    return
  }
  const lists = panel.value?.querySelectorAll<HTMLElement>('[role=listbox]')
  const index = lists
    ? Array.from(lists).indexOf(event.target as HTMLElement)
    : -1
  if (index < 0)
    return
  if (key === 'Enter') {
    event.preventDefault()
    if (canConfirm.value)
      apply()
  }
  else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault()
    const count = columns.value.length
    focusColumn((index + (key === 'ArrowLeft'
      ? -1
      : 1) + count) % count)
  }
}
useEventListener(panel, 'keydown', keydown)
</script>

<template>
  <Popover
    v-bind="rootAttrs" v-model="open"
    :class="[ns.b(), ns.m(componentSize), ns.is('open', open), ns.is('disabled', disabled), ns.is('readonly', readonly), ns.is('invalid', invalid)]"
    :disabled="blocked" :trigger="[]" :placement="placement" :offset="10" :teleported="teleported"
    @close="handleClose"
  >
    <template #reference="{ id }">
      <div
        ref="inputRoot" class="relative inline-flex w-full items-center gap-2"
        :class="[ns.e('trigger'), getInputClasses(componentSize, disabled, invalid, { open, trailing: canClear })]"
      >
        <component :is="prefixIcon || Clock" class="size-4 shrink-0 text-(--field-affix)" :class="ns.e('icon')" aria-hidden="true" />
        <input
          :id="controlId" ref="input" v-bind="controlAttrs" :value="draft ?? displayed"
          class="tabular-nums" :class="[ns.e('input'), inputFieldClass]" :size="format.length + 1" :placeholder="placeholder"
          :disabled="disabled" :readonly="readonly || !editable" :required="required"
          :aria-required="ariaRequired" :aria-invalid="invalid || undefined" :aria-describedby="describedBy"
          :aria-label="controlLabel" :aria-controls="open ? id : undefined" :aria-expanded="open"
          role="combobox" aria-haspopup="dialog" autocomplete="off"
          @input="edit(($event.target as HTMLInputElement).value)"
          @focus="onFocus" @blur="leave" @keydown="keydown"
        >
        <button
          v-if="canClear" type="button" :class="[ns.e('clear'), clearButtonClass]" :aria-label="locale.input.clear"
          @mousedown.prevent @click.stop="clear" @blur="leave"
        >
          <component :is="clearIcon || CircleX" class="size-3.5" />
        </button>
      </div>
    </template>
    <div
      ref="panel" role="dialog" :aria-label="controlLabel" class="w-48 max-w-[calc(100vw-1rem)] p-2" :class="[ns.e('panel'), popperClass]" :style="popperStyle"
      @mousedown.prevent @focusout="leave"
    >
      <div class="relative flex" :class="ns.e('columns')">
        <div aria-hidden="true" :class="ns.e('indicator')" class="pointer-events-none absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 rounded-z-sm bg-z-control-item-bg-active" />
        <TimeColumn
          v-for="column in columns" :key="column.unit" :class="ns.e('column')" :label="labels.of(column.unit)!"
          :count="column.count" :value="column.value" :disabled-values="column.disabled"
          @select="select(column.unit, $event)"
        />
      </div>
      <div class="mt-1 flex justify-end gap-1" :class="ns.e('footer')">
        <Button text size="small" :class="ns.e('cancel')" @click="handleClose">
          {{ locale.common.cancel }}
        </Button>
        <Button text type="primary" size="small" :class="ns.e('confirm')" :disabled="!canConfirm" @click="apply()">
          {{ locale.common.confirm }}
        </Button>
      </div>
    </div>
  </Popover>
</template>
