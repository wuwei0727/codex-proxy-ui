<script setup lang="ts">
import type { Ref } from 'vue'
import type { ComponentSize } from '../../../shared/types'
import type { TooltipOptions } from '../../tooltip/types'
import type { FormFieldControl } from '../context'
import type { FormItemContext, FormItemProp, FormItemValidateState, FormLabelPosition, FormRule } from '../types'
import { useResizeObserver } from '@vueuse/core'
import { computed, inject, onBeforeUnmount, onMounted, provide, reactive, shallowReactive, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../../locale/context'
import { provideComponentSize, useComponentSize } from '../../../shared/composables/useComponentSize'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { configProviderKey } from '../../config-provider/context'
import Tooltip from '../../tooltip/Tooltip.vue'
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
const config = inject(configProviderKey, null)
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
const showOverflowTooltip = computed(() => form?.showOverflowTooltip.value ?? config?.value.form?.showOverflowTooltip ?? false)
const labelText = computed(() => (props.label ?? '') + (form?.labelSuffix.value ?? ''))
const labelTooltip = useOverflowTooltip(useTemplateRef<HTMLSpanElement>('labelTextElement'), () => labelText.value)
const descriptionTooltip = useOverflowTooltip(useTemplateRef<HTMLParagraphElement>('descriptionText'), () => props.description)
const tooltipTriggerClass = 'cursor-help rounded-z-sm focus-visible:outline-2 focus-visible:outline-z-control-outline'

function useOverflowTooltip(element: Readonly<Ref<HTMLElement | null>>, content: () => string | undefined) {
  const target = computed(() => showOverflowTooltip.value ? element.value : null)
  const clipped = shallowRef(false)
  function measure() {
    const el = target.value
    clipped.value = !!el && el.clientWidth > 0 && el.scrollWidth > el.clientWidth
  }
  useResizeObserver(target, measure)
  // 切换语言或修改文字时，单行容器的尺寸可能保持不变。
  watch([target, content], measure, { flush: 'post' })
  return computed<TooltipOptions | undefined>(() => {
    if (!clipped.value || !target.value)
      return
    return {
      virtualTriggering: true,
      virtualRef: target.value,
      content: content(),
      showAfter: 500,
      placement: 'top',
      offset: 6,
    }
  })
}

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
          :class="[ns.e('label'), { small: 'text-z-sm', default: 'text-z', large: 'text-z-lg' }[componentSize], isHorizontal ? 'leading-snug' : 'leading-none']"
        >
          <slot name="label">
            <span
              v-if="showOverflowTooltip && labelText"
              ref="labelTextElement"
              class="truncate"
              :class="labelTooltip && tooltipTriggerClass"
              :tabindex="labelTooltip ? 0 : undefined"
            >
              {{ labelText }}
            </span>
            <template v-else>
              {{ labelText }}
            </template>
          </slot>
          <span
            v-if="isRequired && !form?.hideRequiredAsterisk.value"
            :class="[ns.e('asterisk'), { 'order-first': form?.requireAsteriskPosition.value === 'left' }]"
            aria-hidden="true"
          >
            *
          </span>
          <span v-if="isRequired" class="sr-only">{{ locale.form.required }}</span>
        </component>
        <Tooltip v-if="labelTooltip" v-bind="labelTooltip" />
        <slot name="label-extra" />
      </div>
      <div v-if="$slots.extra && !isHorizontal" :class="ns.e('extra')" class="inline-flex shrink-0 items-center">
        <slot name="extra" />
      </div>
    </div>
    <div :class="ns.e('content')">
      <div v-if="$slots.extra && isHorizontal" :class="ns.e('extra')" class="mb-2 flex justify-end">
        <slot name="extra" />
      </div>
      <p
        v-if="description"
        :id="descriptionId"
        ref="descriptionText"
        :class="[
          ns.e('description'),
          showOverflowTooltip && 'w-fit max-w-full truncate',
          descriptionTooltip && tooltipTriggerClass,
        ]"
        :tabindex="descriptionTooltip ? 0 : undefined"
      >
        {{ description }}
      </p>
      <Tooltip v-if="descriptionTooltip" v-bind="descriptionTooltip" />
      <slot />
      <!-- 第一行错误沿用字段间距，多行才撑高布局。 -->
      <Transition name="z-zoom-in-top">
        <p v-if="showError" :id="errorId" :class="ns.e('error')" aria-live="polite">
          {{ validateMessage }}
        </p>
      </Transition>
    </div>
  </div>
</template>
