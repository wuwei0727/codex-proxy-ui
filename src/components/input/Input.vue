<script setup lang="ts">
import type { Component, StyleValue } from 'vue'
import type { ComponentSize } from '../../shared/types'
import { Eye, EyeOff, X } from '@lucide/vue'
import { computed, nextTick, shallowRef, useAttrs, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { clearButtonClass, getInputClasses, inputFieldClass } from '../../shared/styles/input'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    placeholder?: string
    type?: string
    disabled?: boolean
    clearable?: boolean
    showPassword?: boolean
    maxlength?: number | string
    showWordLimit?: boolean
    prefixIcon?: string | Component
    suffixIcon?: string | Component
    clearIcon?: string | Component
    inputStyle?: StyleValue
    formatter?: (value: string) => string
    parser?: (value: string) => string
    size?: ComponentSize
    validateEvent?: boolean
  }>(),
  {
    validateEvent: true,
    placeholder: '',
    type: 'text',
    disabled: undefined,
  },
)
const emit = defineEmits<{
  input: [value: string]
  change: [value: string]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()
defineSlots<{ prefix?: () => unknown, suffix?: () => unknown }>()
const ns = useNamespace('input')
const componentSize = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)

const locale = useLocale()

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const { controlId, invalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
watch(model, () => {
  void validate('change')
})
const inputRef = useTemplateRef<HTMLInputElement>('input')
const passwordVisible = shallowRef(false)
const composing = shallowRef(false)
const inputType = computed(() => props.showPassword
  ? passwordVisible.value ? 'text' : 'password'
  : props.type)
function focus() {
  inputRef.value?.focus()
}
function clear() {
  model.value = ''
  emit('input', '')
  emit('change', '')
  emit('clear')
  focus()
}
defineExpose({
  input: inputRef,
  isComposing: composing,
  focus,
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
  clear,
})

const showClear = computed(() => Boolean(props.clearable && model.value && !disabled.value && (attrs.readonly === undefined || attrs.readonly === false)))
const containerClasses = computed(() => getInputClasses(componentSize.value, disabled.value, invalid.value, {
  trailing: Boolean(showClear.value || props.showPassword),
}))

const formatText = computed(() => props.type === 'text' && !props.showPassword)
const displayedValue = computed(() => formatText.value && props.formatter
  ? props.formatter(model.value)
  : model.value)

function updateModel(event: Event) {
  if (composing.value)
    return
  const input = event.target as HTMLInputElement
  const raw = input.value
  const value = formatText.value && props.parser
    ? props.parser(raw)
    : raw
  if (value !== model.value) {
    model.value = value
    emit('input', value)
  }
  if (formatText.value && (props.formatter || props.parser)) {
    // 根据光标右侧的剩余长度恢复位置，允许在格式化文本中间编辑。
    const tail = raw.length - (input.selectionStart ?? raw.length)
    void nextTick(() => {
      if (composing.value || inputRef.value !== input)
        return
      const displayed = displayedValue.value
      if (input.value !== displayed)
        input.value = displayed
      if (displayed !== raw && document.activeElement === input) {
        const position = Math.max(0, displayed.length - tail)
        input.setSelectionRange(position, position)
      }
    })
  }
  return value
}

function handleChange(event: Event) {
  const value = updateModel(event)
  if (value !== undefined)
    emit('change', value)
}

function finishComposition(event: CompositionEvent) {
  composing.value = false
  // 浏览器可能紧接着发送 input，等模型同步后再补齐没有 input 的情况
  queueMicrotask(() => {
    void nextTick(() => updateModel(event))
  })
}

function syncAutofill(event: AnimationEvent) {
  if (event.animationName === 'z-input-autofill-sync')
    updateModel(event)
}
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
    <span class="group/input relative inline-flex w-full items-center gap-2" :class="[ns.e('wrapper'), containerClasses]">
      <span v-if="$slots.prefix || prefixIcon" :class="ns.e('prefix')" class="inline-flex shrink-0 text-(--field-affix)">
        <slot name="prefix">
          <component :is="prefixIcon" :size="16" aria-hidden="true" />
        </slot>
      </span>
      <input
        :id="controlId"
        ref="input"
        autocomplete="off"
        :maxlength="maxlength"
        v-bind="controlAttrs"
        :value="displayedValue"
        :style="inputStyle"
        :class="[ns.e('field'), inputFieldClass]"
        :placeholder="placeholder"
        :type="inputType"
        :disabled="disabled"
        :required="required"
        :aria-describedby="describedBy"
        :aria-invalid="invalid || undefined"
        :aria-required="ariaRequired"
        @animationstart="syncAutofill"
        @change="handleChange"
        @input="updateModel"
        @compositionstart="composing = true"
        @compositionend="finishComposition"
        @focus="emit('focus', $event)"
        @blur="emit('blur', $event); validate('blur')"
      >
      <span v-if="showWordLimit && maxlength != null && type === 'text' && !showPassword" class="shrink-0 text-z-xs tabular-nums text-z-text-secondary" :class="ns.e('count')">
        {{ model.length }} / {{ maxlength }}
      </span>
      <span v-if="$slots.suffix || suffixIcon" :class="ns.e('suffix')" class="inline-flex shrink-0 text-(--field-affix)">
        <slot name="suffix">
          <component :is="suffixIcon" :size="16" aria-hidden="true" />
        </slot>
      </span>
      <button
        v-if="showClear"
        type="button"
        :aria-label="locale.input.clear"
        :class="[ns.e('clear'), clearButtonClass]"
        class="pointer-events-none opacity-0 group-focus-within/input:pointer-events-auto group-focus-within/input:opacity-100 group-hover/input:pointer-events-auto group-hover/input:opacity-100"
        @mousedown.prevent
        @click="clear"
      >
        <component :is="clearIcon ?? X" :size="14" aria-hidden="true" />
      </button>
      <button
        v-if="showPassword"
        type="button"
        :class="[ns.e('password-toggle'), clearButtonClass]"
        :aria-label="(passwordVisible ? locale.input.hide : locale.input.show)(typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : locale.input.content)"
        :aria-pressed="passwordVisible"
        :disabled="disabled"
        @mousedown.prevent
        @click="passwordVisible = !passwordVisible"
      >
        <EyeOff v-if="passwordVisible" :size="14" /><Eye v-else :size="14" />
      </button>
    </span>
  </div>
</template>

<style scoped>
.z-input__field:-webkit-autofill,
.z-input__field:-webkit-autofill:hover,
.z-input__field:-webkit-autofill:focus,
.z-input__field:autofill {
  animation-name: z-input-autofill-sync;
  animation-duration: 1ms;
  background-clip: text !important;
  -webkit-background-clip: text !important;
  -webkit-text-fill-color: var(--z-color-text) !important;
  -webkit-box-shadow: none !important;
  box-shadow: none !important;
}

@keyframes z-input-autofill-sync {
  from {
    opacity: 1;
  }

  to {
    opacity: 1;
  }
}
</style>
