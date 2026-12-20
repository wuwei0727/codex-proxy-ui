<script setup lang="ts">
import type { ComponentSize } from '../../../shared/types'
import type { FormFieldControl } from '../context'
import type { FormItemContext, FormItemProp, FormItemValidateState, FormLabelPosition, FormRule } from '../types'
import { useResizeObserver } from '@vueuse/core'
import { computed, inject, onBeforeUnmount, onMounted, provide, reactive, shallowReactive, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../../locale/context'
import { provideComponentSize, useComponentSize } from '../../../shared/composables/useComponentSize'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { useFormItemValidation } from '../composables/useFormItemValidation'
import { formFieldKey, formKey } from '../context'

const props = withDefaults(defineProps<{
  size?: ComponentSize
  label?: string
  labelPosition?: FormLabelPosition | ''
  labelWidth?: string | number
  description?: string
  error?: string
  required?: boolean
  for?: string
  prop?: FormItemProp
  rules?: FormRule | FormRule[]
  showMessage?: boolean
  validateStatus?: FormItemValidateState
}>(), { required: undefined, showMessage: undefined })
const slots = defineSlots<{ 'default': () => unknown, 'label'?: () => unknown, 'label-extra'?: () => unknown, 'extra'?: () => unknown }>()
const ns = useNamespace('form-item')
provideComponentSize(() => props.size, 'form')
const componentSize = useComponentSize(() => props.size)
const locale = useLocale()
const form = inject(formKey, null)
const validation = useFormItemValidation(props, form)
const { propString, validateState, validateMessage, isRequired, isResetting, validate } = validation
const fieldId = `field-${useId()}`
const labelId = `${fieldId}-label`
const controls = shallowReactive(new Set<FormFieldControl>())
const controlIds = computed(() => [...controls].map(control => control.id.value))
const rootRef = useTemplateRef<HTMLElement>('root')
const labelRef = useTemplateRef<HTMLElement>('labelContent')
const resolvedControlId = computed(() => props.for ?? (controlIds.value.length === 1
  ? controlIds.value[0]
  : undefined))
// 分组控件保留真实 ID 以传递表单状态和聚焦，但原生 label 不能关联组容器。
const labelFor = computed(() => [...controls].find(control => control.id.value === resolvedControlId.value)?.labelable === false
  ? undefined
  : resolvedControlId.value)
const isGroup = computed(() => !resolvedControlId.value && controlIds.value.length > 1)
const hasLabel = computed(() => Boolean(props.label || slots.label))
const labelPosition = computed(() => props.labelPosition || form?.labelPosition.value || 'top')
const labelWidth = computed(() => props.labelWidth ?? form?.labelWidth.value ?? 'auto')
const isHorizontal = computed(() => labelPosition.value !== 'top')
const measuredWidth = shallowRef(0)
useResizeObserver(labelRef, ([entry]) => {
  measuredWidth.value = Math.ceil(entry?.contentRect.width ?? 0)
})
const registeredWidth = computed(() => isHorizontal.value && labelWidth.value === 'auto' && hasLabel.value
  ? measuredWidth.value
  : 0)
const unregisterLabel = form?.registerLabelWidth(registeredWidth)
const layoutStyle = computed(() => {
  if (!isHorizontal.value)
    return undefined
  const width = labelWidth.value === 'auto'
    ? form?.autoLabelWidth.value || measuredWidth.value
    : labelWidth.value
  return { gridTemplateColumns: `${typeof width === 'number'
    ? `${width}px`
    : width} minmax(0, 1fr)` }
})
const showError = computed(() => Boolean(validateMessage.value && (props.showMessage ?? form?.showMessage.value ?? true)))
const descriptionId = computed(() => props.description
  ? `${fieldId}-description`
  : undefined)
const errorId = computed(() => showError.value
  ? `${fieldId}-error`
  : undefined)
const describedBy = computed(() => [descriptionId.value, errorId.value].filter(Boolean).join(' ') || undefined)
function focus() {
  const id = resolvedControlId.value ?? controlIds.value[0]
  const control = rootRef.value && [
    ...rootRef.value.querySelectorAll<HTMLElement>('[id]'),
  ].find(element => element.id === id)
  const target = control?.querySelector<HTMLElement>('[tabindex="0"]') ?? control
  target?.focus({ preventScroll: true })
}
function scrollIntoView(options: boolean | ScrollIntoViewOptions = { block: 'nearest' }) {
  rootRef.value?.scrollIntoView(options)
}
const context: FormItemContext = reactive({
  $el: computed(() => rootRef.value ?? undefined),
  prop: computed(() => props.prop),
  propString,
  fieldValue: validation.fieldValue,
  validateState,
  validateMessage,
  validate,
  resetField: validation.resetField,
  clearValidate: validation.clearValidate,
  setInitialValue: validation.setInitialValue,
  getInitialValue: validation.getInitialValue,
  focus,
  scrollIntoView,
})
let unregisterField: (() => void) | undefined
onMounted(() => {
  watch(propString, () => {
    unregisterField?.()
    validation.clearValidate()
    unregisterField = propString.value
      ? form?.register(context)
      : undefined
  }, { immediate: true })
})
onBeforeUnmount(() => {
  unregisterField?.()
  unregisterLabel?.()
})
defineExpose(context)
provide(formFieldKey, {
  controlId: resolvedControlId,
  labelledBy: computed(() => hasLabel.value ? labelId : undefined),
  describedBy,
  invalid: computed(() => validateState.value === 'error'),
  required: isRequired,
  isResetting,
  validate,
  registerControl(control) {
    controls.add(control)
    return () => controls.delete(control)
  },
})
</script>

<template>
  <div
    ref="root"
    class="relative min-w-0"
    :class="[
      ns.b(), ns.m(componentSize), ns.m(`label-${labelPosition}`),
      ns.is('required', isRequired), ns.is(validateState, !!validateState),
      { 'grid items-start gap-x-3': isHorizontal },
    ]"
    :style="layoutStyle"
    :role="isGroup ? 'group' : undefined"
    :aria-labelledby="isGroup && hasLabel ? labelId : undefined"
  >
    <div
      v-if="hasLabel || $slots.extra || isHorizontal"
      class="flex min-w-0 items-center gap-3"
      :class="isHorizontal ? [{ small: 'min-h-z-control-sm', default: 'min-h-z-control', large: 'min-h-z-control-lg' }[componentSize], labelPosition === 'right' ? 'justify-end' : 'justify-start'] : 'mb-2 min-h-4 justify-between'"
    >
      <div ref="labelContent" class="inline-flex items-center gap-1.5" :class="isHorizontal && labelWidth === 'auto' ? 'w-max shrink-0' : 'min-w-0'">
        <!-- 复合字段提供组标签，控件保留独立 ID；显式 for 只关联指定控件 -->
        <component
          :is="labelFor ? 'label' : 'span'"
          :id="labelId"
          :for="labelFor"
          class="flex min-w-0 items-center gap-1.5 font-medium text-z-text-secondary"
          :class="[ns.e('label'), { small: 'text-z-sm', default: 'text-z', large: 'text-z-lg' }[componentSize], isHorizontal ? 'leading-snug' : 'leading-none']"
        >
          <slot name="label">
            {{ label }}{{ form?.labelSuffix.value }}
          </slot>
          <span
            v-if="isRequired && !form?.hideRequiredAsterisk.value"
            class="font-bold text-z-error"
            :class="[ns.e('asterisk'), { 'order-first': form?.requireAsteriskPosition.value === 'left' }]"
            aria-hidden="true"
          >
            *
          </span>
          <span v-if="isRequired" class="sr-only">{{ locale.form.required }}</span>
        </component>
        <slot name="label-extra" />
      </div>
      <div v-if="$slots.extra && !isHorizontal" class="inline-flex shrink-0 items-center" :class="ns.e('extra')">
        <slot name="extra" />
      </div>
    </div>
    <div class="relative min-w-0" :class="ns.e('content')">
      <div v-if="$slots.extra && isHorizontal" class="mb-2 flex justify-end" :class="ns.e('extra')">
        <slot name="extra" />
      </div>
      <p v-if="description" :id="descriptionId" :class="ns.e('description')" class="mt-0 mb-2 text-xs leading-[1.35] font-emphasis text-z-text-quaternary">
        {{ description }}
      </p>
      <slot />
      <!-- 第一行错误沿用字段间距，多行才撑高布局。 -->
      <Transition name="z-zoom-in-top">
        <p v-if="showError" :id="errorId" :class="ns.e('error')" class="mt-1.25 mb-[calc(-1em-1.25*var(--spacing))] w-full text-xs leading-none wrap-anywhere font-normal text-z-error-text" aria-live="polite">
          {{ validateMessage }}
        </p>
      </Transition>
    </div>
  </div>
</template>
