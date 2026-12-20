<script setup lang="ts" generic="Value extends number | null = number">
import type { ComponentSize } from '../../shared/types'
import { Minus, Plus } from '@lucide/vue'
import { computed, shallowRef, useAttrs, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { getInputClasses, inputPlaceholderClass } from '../../shared/styles/input'
import { isComposingKey } from '../../shared/utils/keyboard'
import IconButton from '../icon-button/IconButton.vue'
import { addStep, nearestStep } from './utils/value'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    stepStrictly?: boolean
    valueOnClear?: Value | number | 'min' | 'max'
    formatter?: (value: string) => string
    parser?: (value: string) => string
    placeholder?: string
    unit?: string
    disabled?: boolean
    readonly?: boolean
    controls?: boolean
    precision?: number
    size?: ComponentSize
    validateEvent?: boolean
  }>(),
  {
    validateEvent: true,
    min: undefined,
    max: undefined,
    step: 1,
    unit: undefined,
    disabled: undefined,
    controls: true,
  },
)
const emit = defineEmits<{ input: [value: string], change: [value: number | Value], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()
defineSlots<{ prefix?: () => unknown, suffix?: () => unknown }>()
const ns = useNamespace('input-number')
const componentSize = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)

const locale = useLocale()

const model = defineModel<number | Value>({ required: true })
const attrs = useAttrs()
const { controlId, invalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const inputRef = useTemplateRef<HTMLInputElement>('input')
const draft = shallowRef<string>()
const textInput = computed(() => Boolean(props.formatter || props.parser))
const formattedValue = computed(() => {
  if (model.value === null)
    return ''
  const value = String(model.value)
  return props.formatter?.(value) ?? value
})
const controlLabel = computed(() => typeof attrs['aria-label'] === 'string'
  ? attrs['aria-label']
  : locale.value.common.value)
const editable = computed(() => !disabled.value && !props.readonly)
const canDecrease = computed(() => editable.value && (model.value === null || props.min === undefined || model.value > props.min))
const canIncrease = computed(() => editable.value && (model.value === null || props.max === undefined || model.value < props.max))
watch(model, () => {
  draft.value = undefined
})
defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
})

function normalize(value: number) {
  const stepped = props.stepStrictly && props.step > 0
    ? nearestStep(value, props.step)
    : value
  const rounded = props.precision === undefined
    ? stepped
    : Number(stepped.toFixed(props.precision))
  return Math.min(props.max ?? Number.POSITIVE_INFINITY, Math.max(props.min ?? Number.NEGATIVE_INFINITY, rounded))
}

function updateDraft(event: Event) {
  if (!editable.value)
    return
  draft.value = (event.target as HTMLInputElement).value
  emit('input', draft.value)
}

function commit(value: number | Value | undefined) {
  draft.value = undefined
  if (!editable.value || value === undefined)
    return
  const next = value === null
    ? value
    : normalize(value)
  if (next !== model.value && (next === null || Number.isFinite(next))) {
    model.value = next
    emit('change', next)
    validate('change')
  }
}

function parseDraft(text: string) {
  const parsed = (props.parser?.(text) ?? text).trim()
  return parsed === ''
    ? Number.NaN
    : Number(parsed)
}

function commitDraft() {
  if (draft.value === undefined)
    return
  if (draft.value.trim() === '') {
    // 原生数字框在负号或指数尚未输入完整时也会报告空字符串
    const clear = inputRef.value?.validity.badInput ? undefined : props.valueOnClear
    commit(clear === 'min' || clear === 'max'
      ? props[clear]
      : clear)
    return
  }
  const value = parseDraft(draft.value)
  commit(Number.isFinite(value)
    ? value
    : undefined)
}

function stepBy(direction: -1 | 1) {
  const base = draft.value === undefined
    ? model.value
    : parseDraft(draft.value)
  commit(addStep(base !== null && Number.isFinite(base)
    ? base
    : 0, props.step * direction))
}

function handleKeydown(event: KeyboardEvent) {
  if ((!textInput.value && !props.stepStrictly) || !editable.value || isComposingKey(event))
    return
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault()
    stepBy(event.key === 'ArrowUp'
      ? 1
      : -1)
  }
}
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="inline-flex items-center"
    :data-size="componentSize"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', disabled), ns.is('invalid', invalid),
      ns.is('readonly', readonly),
      getInputClasses(componentSize, disabled, invalid, { inset: controls ? 'item' : 'text' }),
    ]"
  >
    <IconButton
      v-if="controls"
      text
      :aria-label="locale.inputNumber.decrease(controlLabel)"
      size="small"
      class="size-(--field-row)!"
      :class="ns.e('decrease')"
      :disabled="!canDecrease"
      @click="stepBy(-1)"
    >
      <Minus class="size-3" :class="invalid && canDecrease && 'text-z-error'" />
    </IconButton>

    <span class="inline-flex min-w-0 flex-1 items-baseline justify-center gap-1" :class="ns.e('wrapper')">
      <span v-if="$slots.prefix" :class="ns.e('prefix')" class="inline-flex shrink-0 self-center text-(--field-affix)">
        <slot name="prefix" />
      </span>
      <input
        v-bind="controlAttrs"
        :id="controlId"
        ref="input"
        inputmode="decimal"
        :type="textInput ? 'text' : 'number'"
        :role="textInput ? 'spinbutton' : undefined"
        :aria-valuenow="textInput ? model ?? undefined : undefined"
        :aria-valuemin="textInput ? min : undefined"
        :aria-valuemax="textInput ? max : undefined"
        :value="draft ?? formattedValue"
        :placeholder="placeholder"
        :aria-label="String(controlLabel)"
        :aria-describedby="describedBy"
        :aria-invalid="invalid || undefined"
        :required="required"
        :aria-required="ariaRequired"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :readonly="readonly"
        class="h-(--field-row) min-w-0 appearance-[textfield] border-0 bg-transparent p-0 font-mono tabular-nums text-z-text outline-none disabled:text-z-text-disabled [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
        :class="[ns.e('field'), inputPlaceholderClass, componentSize === 'small' ? 'w-9 text-right font-bold' : 'w-full text-center']"
        @input="updateDraft"
        @keydown="handleKeydown"
        @change="commitDraft"
        @focus="emit('focus', $event)"
        @blur="commitDraft(); emit('blur', $event); validate('blur')"
      >
      <span v-if="$slots.suffix" :class="ns.e('suffix')" class="inline-flex shrink-0 self-center text-(--field-affix)">
        <slot name="suffix" />
      </span>
      <span v-else-if="unit" class="shrink-0 text-[9px] font-emphasis text-(--field-affix)" :class="ns.e('unit')">
        {{ unit }}
      </span>
    </span>

    <IconButton
      v-if="controls"
      text
      :aria-label="locale.inputNumber.increase(controlLabel)"
      size="small"
      class="size-(--field-row)!"
      :class="ns.e('increase')"
      :disabled="!canIncrease"
      @click="stepBy(1)"
    >
      <Plus class="size-3" :class="invalid && canIncrease && 'text-z-error'" />
    </IconButton>
  </div>
</template>
