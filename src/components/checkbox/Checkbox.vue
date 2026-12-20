<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import type { CheckboxValue } from './types'
import { Check, Minus } from '@lucide/vue'
import { computed, inject, useAttrs, useTemplateRef } from 'vue'
import { choiceButtonClasses } from '../../shared/composables/useChoiceGroup'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { choiceLabelClasses } from '../../shared/styles/choice'
import { checkboxGroupKey } from './context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    size?: ComponentSize
    validateEvent?: boolean
    value?: CheckboxValue
    name?: string
    label?: CheckboxValue
    indeterminate?: boolean
    disabled?: boolean
  }>(),
  {
    validateEvent: true,
    label: undefined,
    value: undefined,
    indeterminate: false,
    disabled: undefined,
  },
)
const emit = defineEmits<{ change: [value: boolean], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()
defineSlots<{ default?: () => unknown, label?: () => unknown }>()
const ns = useNamespace('checkbox')
const group = inject(checkboxGroupKey, null)
const componentSize = useComponentSize(() => props.size ?? group?.size.value)
const formDisabled = useFormDisabled(props)

const model = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const { controlId, invalid: fieldInvalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const inputRef = useTemplateRef<HTMLInputElement>('input')
defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
})
const optionValue = computed(() => props.value ?? props.label)
const checked = computed(() => group
  ? optionValue.value !== undefined && group.isChecked(optionValue.value)
  : model.value)
const active = computed(() => checked.value || props.indeterminate)
const button = computed(() => group?.button.value)
const invalid = computed(() => fieldInvalid.value || group?.invalid.value)
const disabled = computed(() => group
  ? props.disabled || group.disabled.value || optionValue.value === undefined || group.isLimited(checked.value)
  : formDisabled.value)

function handleChange(event: Event) {
  const input = event.target as HTMLInputElement
  const next = input.checked
  // 半选时点击可能清空选择，最终勾选状态由模型决定。
  input.checked = checked.value
  input.indeterminate = props.indeterminate
  if (disabled.value || next === checked.value)
    return
  if (group && optionValue.value !== undefined) {
    group.toggle(optionValue.value, next)
  }
  else {
    model.value = next
    validate('change')
  }
  emit('change', next)
}

const boxClasses = computed(() => [
  'relative inline-flex shrink-0 items-center justify-center rounded-z-sm border-0 transition-[background-color,box-shadow,color] duration-z-fast ease-z-standard',
  { small: 'size-3.5', default: 'size-4', large: 'size-5' }[componentSize.value],
  disabled.value
    ? 'bg-z-bg-container-disabled text-z-text-disabled'
    : invalid.value
      ? active.value ? 'bg-z-error text-z-white' : 'bg-z-error-container text-transparent shadow-[inset_0_0_0_1px_var(--z-color-error)]'
      : active.value
        ? 'bg-z-primary text-z-text-light-solid'
        : 'bg-z-bg-container text-transparent shadow-[inset_0_0_0_1px_var(--z-color-border)]',
])
</script>

<template>
  <!-- 原生控件嵌套在标签内，整行保持同一点击目标 -->
  <!-- eslint-disable-next-line vue-a11y/label-has-for -->
  <label
    v-bind="rootAttrs"
    :style="button && checked && !invalid ? group?.buttonStyle.value : undefined"
    class="group relative inline-flex min-h-4 min-w-4 select-none items-center leading-none font-emphasis"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', disabled), ns.is('invalid', invalid),
      button && ns.m('button'), ns.is('checked', checked), ns.is('indeterminate', indeterminate),
      choiceLabelClasses[componentSize],
      button && choiceButtonClasses(componentSize, checked, invalid, disabled),
      disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
    ]"
  >
    <input
      v-bind="controlAttrs"
      :id="controlId"
      ref="input"
      :checked="checked"
      :indeterminate="indeterminate"
      :name="name"
      :value="(group ? optionValue : value) ?? 'on'"
      type="checkbox"
      class="peer sr-only"
      :class="ns.e('input')"
      :aria-label="typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : label !== undefined ? String(label) : undefined"
      :aria-describedby="describedBy"
      :aria-invalid="invalid || undefined"
      :required="required"
      :aria-required="ariaRequired"
      :disabled="disabled"
      @change="handleChange"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event); validate('blur')"
    >
    <span
      v-if="!button"
      :class="[ns.e('box'), boxClasses]"
      class="peer-focus-visible:ring-2 peer-focus-visible:ring-z-control-outline peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-z-bg-container"
    >
      <Minus
        class="absolute size-3/4 transition-opacity duration-z-fast ease-z-standard"
        :class="indeterminate ? 'opacity-100' : 'opacity-0'"
      />
      <Check
        class="absolute size-3/4 transition-opacity duration-z-fast ease-z-standard"
        :class="!indeterminate && checked ? 'opacity-100' : 'opacity-0'"
      />
    </span>
    <span v-if="label !== undefined || $slots.default || $slots.label" class="min-w-0 leading-none font-emphasis" :class="ns.e('label')">
      <slot>
        <slot name="label">{{ label }}</slot>
      </slot>
    </span>
  </label>
</template>
