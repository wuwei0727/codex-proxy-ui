<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { ComponentSize } from '../../shared/types'
import { useResizeObserver } from '@vueuse/core'
import { nextTick, shallowRef, useAttrs, useTemplateRef, watch } from 'vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { getInputClasses, inputPlaceholderClass } from '../../shared/styles/input'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    placeholder?: string
    inputStyle?: StyleValue
    disabled?: boolean
    size?: ComponentSize
    validateEvent?: boolean
    maxlength?: number | string
    showWordLimit?: boolean
    rows?: number
    autosize?: boolean | { minRows?: number, maxRows?: number }
    resize?: 'none' | 'both' | 'horizontal' | 'vertical'
  }>(),
  {
    validateEvent: true,
    placeholder: '',
    disabled: undefined,
    rows: 5,
    resize: 'vertical',
  },
)
const emit = defineEmits<{ input: [value: string], change: [value: string], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()
const ns = useNamespace('textarea')
const componentSize = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const { controlId, invalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const textareaRef = useTemplateRef<HTMLTextAreaElement>('textarea')
const composing = shallowRef(false)
function updateModel(event: Event) {
  if (composing.value)
    return
  const value = (event.target as HTMLTextAreaElement).value
  if (value !== model.value) {
    model.value = value
    emit('input', value)
  }
}

function handleChange(event: Event) {
  updateModel(event)
  emit('change', (event.target as HTMLTextAreaElement).value)
  validate('change')
}

function finishComposition(event: CompositionEvent) {
  composing.value = false
  // 浏览器可能紧接着发送 input，等模型同步后再补齐没有 input 的情况
  queueMicrotask(() => {
    void nextTick(() => updateModel(event))
  })
}
function resizeToContent() {
  const element = textareaRef.value
  if (!element)
    return
  if (!props.autosize) {
    element.style.height = ''
    return
  }
  const options = typeof props.autosize === 'object'
    ? props.autosize
    : {}
  const style = getComputedStyle(element)
  const lineHeight = Number.parseFloat(style.lineHeight)
  const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom)
  const minHeight = (options.minRows ?? props.rows) * lineHeight + padding
  const maxHeight = (options.maxRows ?? Infinity) * lineHeight + padding
  // 先折叠测量高度，避免原生 rows 的固有高度被计入内容高度。
  element.style.height = '0px'
  element.style.height = `${Math.max(minHeight, Math.min(maxHeight, element.scrollHeight))}px`
}
watch([
  model,
  () => props.autosize,
  () => props.rows,
  componentSize,
], () => {
  void nextTick(resizeToContent)
}, { immediate: true, deep: true })
let previousWidth = 0
useResizeObserver(textareaRef, ([entry]) => {
  if (entry && entry.contentRect.width !== previousWidth) {
    previousWidth = entry.contentRect.width
    resizeToContent()
  }
})
function clear() {
  model.value = ''
  emit('input', '')
  emit('change', '')
  validate('change')
}
defineExpose({
  textarea: textareaRef,
  isComposing: composing,
  resizeTextarea: resizeToContent,
  focus: () => textareaRef.value?.focus(),
  blur: () => textareaRef.value?.blur(),
  select: () => textareaRef.value?.select(),
  clear,
})
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="min-w-0"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', disabled), ns.is('invalid', invalid),
      ns.is('readonly', attrs.readonly === '' || Boolean(attrs.readonly)),
    ]"
  >
    <textarea
      :id="controlId"
      ref="textarea"
      autocomplete="off"
      :maxlength="maxlength"
      v-bind="controlAttrs"
      :value="model"
      class="z-scrollbar w-full font-emphasis leading-(--field-row) placeholder:font-normal"
      :class="[ns.e('field'), getInputClasses(componentSize, disabled, invalid), inputPlaceholderClass]"
      :style="[inputStyle, { resize: disabled || autosize ? 'none' : resize }]"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-describedby="describedBy"
      :aria-invalid="invalid || undefined"
      :aria-required="ariaRequired"
      @input="updateModel"
      @change="handleChange"
      @compositionstart="composing = true"
      @compositionend="finishComposition"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event); validate('blur')"
    />
    <span v-if="showWordLimit && maxlength != null" class="mt-1 block text-end text-z-xs tabular-nums text-z-text-secondary" :class="ns.e('count')">
      {{ model.length }} / {{ maxlength }}
    </span>
  </div>
</template>
