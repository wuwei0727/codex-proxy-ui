<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import type { RadioValue } from './types'
import { computed, inject, useAttrs, useTemplateRef } from 'vue'
import { choiceButtonClasses } from '../../shared/composables/useChoiceGroup'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { choiceLabelClasses } from '../../shared/styles/choice'
import { radioGroupKey } from './context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    size?: ComponentSize
    validateEvent?: boolean
    value?: RadioValue
    name?: string
    label?: string | number | boolean
    disabled?: boolean
  }>(),
  {
    validateEvent: true,
    label: undefined,
    value: undefined,
    disabled: undefined,
  },
)
const emit = defineEmits<{ change: [value: RadioValue], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()
defineSlots<{
  default?: () => unknown
}>()
const ns = useNamespace('radio')
const group = inject(radioGroupKey, null)
const componentSize = useComponentSize(() => props.size ?? group?.size.value)
const formDisabled = useFormDisabled(props)
const disabled = computed(() => group
  ? props.disabled || group.disabled.value
  : formDisabled.value)

const model = defineModel<RadioValue | undefined>({ default: undefined })
const attrs = useAttrs()
const inputRef = useTemplateRef<HTMLInputElement>('input')
defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
})
const { controlId, invalid: fieldInvalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const optionValue = computed(() => props.value ?? props.label)
const checked = computed(() => optionValue.value !== undefined && (group ? group.model.value : model.value) === optionValue.value)
const button = computed(() => group?.button.value)
const invalid = computed(() => fieldInvalid.value || group?.invalid.value)

function handleChange() {
  if (disabled.value || checked.value || optionValue.value === undefined)
    return
  if (group) {
    group.select(optionValue.value)
  }
  else {
    model.value = optionValue.value
    validate('change')
  }
  emit('change', optionValue.value)
}

const indicatorClasses = computed(() => [
  'relative inline-grid shrink-0 place-items-center rounded-full transition-colors duration-z-fast ease-z-standard',
  { small: 'size-3.5', default: 'size-4', large: 'size-5' }[componentSize.value],
  disabled.value
    ? 'bg-z-bg-container-disabled text-z-text-disabled'
    : invalid.value
      ? checked.value ? 'bg-z-error text-z-white' : 'bg-z-error-container text-transparent shadow-[inset_0_0_0_1px_var(--z-color-error)]'
      : checked.value
        ? 'bg-z-primary text-z-text-light-solid'
        : 'bg-z-fill-secondary text-transparent',
])
</script>

<template>
  <!-- 原生控件嵌套在标签内，整行保持同一点击目标 -->
  <!-- eslint-disable-next-line vue-a11y/label-has-for -->
  <label
    v-bind="rootAttrs"
    :style="button && checked && !invalid ? group?.buttonStyle.value : undefined"
    class="group relative inline-flex min-h-4 min-w-4 items-center"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', disabled), ns.is('invalid', invalid),
      button && ns.m('button'), ns.is('checked', checked),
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
      :aria-describedby="describedBy"
      :aria-invalid="invalid || undefined"
      :required="required"
      :aria-required="ariaRequired"
      type="radio"
      class="peer sr-only"
      :class="ns.e('input')"
      :name="group?.name.value ?? name"
      :value="optionValue"
      :aria-label="typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : label !== undefined ? String(label) : undefined"
      :disabled="disabled"
      @change="handleChange"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event); validate('blur')"
    >
    <span
      v-if="!button"
      :class="[ns.e('indicator'), indicatorClasses]"
      class="peer-focus-visible:ring-2 peer-focus-visible:ring-z-control-outline peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-z-bg-container"
    >
      <span v-if="checked" class="size-[37.5%] rounded-full bg-current" :class="ns.e('dot')" />
    </span>
    <span v-if="$slots.default" class="min-w-0 flex-1" :class="ns.e('label')">
      <slot />
    </span>
    <span v-else-if="label !== undefined" class="leading-none font-emphasis" :class="ns.e('label')">
      {{ label }}
    </span>
  </label>
</template>
