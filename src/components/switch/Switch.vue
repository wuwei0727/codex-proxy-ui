<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import { LoaderCircle } from '@lucide/vue'
import { computed, shallowRef, useAttrs, useTemplateRef } from 'vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    size?: ComponentSize
    validateEvent?: boolean
    label?: string
    disabled?: boolean
    loading?: boolean
    beforeChange?: () => boolean | Promise<boolean>
    activeText?: string
    inactiveText?: string
    inlinePrompt?: boolean
    width?: string | number
  }>(),
  {
    validateEvent: true,
    disabled: undefined,
    activeText: '',
    inactiveText: '',
    inlinePrompt: false,
    width: '',
  },
)
const emit = defineEmits<{ change: [value: boolean], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()
const ns = useNamespace('switch')
const componentSize = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)

const model = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const inputRef = useTemplateRef<HTMLInputElement>('input')
defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
})
const { controlId, invalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const pending = shallowRef(false)
const blocked = computed(() => disabled.value || props.loading || pending.value)
async function handleChange(event: Event) {
  const input = event.target as HTMLInputElement
  const next = input.checked
  // 先恢复原生勾选状态，异步校验通过前不改变模型。
  input.checked = model.value
  if (blocked.value || next === model.value)
    return
  if (props.beforeChange) {
    pending.value = true
    try {
      const result = props.beforeChange()
      if (!(typeof result === 'boolean'
        ? result
        : await result)) {
        return
      }
    }
    catch {
      return
    }
    finally {
      pending.value = false
    }
    if (!inputRef.value || blocked.value || next === model.value)
      return
  }
  model.value = next
  emit('change', next)
  validate('change')
}

const hasStateText = computed(() => Boolean(props.activeText || props.inactiveText))
const inlineText = computed(() => model.value ? props.activeText : props.inactiveText)
const trackStyle = computed(() => props.width === ''
  ? undefined
  : {
      width: typeof props.width === 'number' || /^\d+(?:\.\d+)?$/.test(props.width)
        ? `${props.width}px`
        : props.width,
    })

const trackClasses = computed(() => [
  { small: 'h-5 min-w-9 [--thumb:1rem]', default: 'h-6 min-w-11 [--thumb:1.25rem]', large: 'h-7 min-w-13 [--thumb:1.5rem]' }[componentSize.value],
  disabled.value
    ? 'bg-z-bg-container-disabled shadow-none'
    : invalid.value
      ? model.value ? 'bg-z-error' : 'bg-z-error-container shadow-[inset_0_0_0_1px_var(--z-color-error)]'
      : model.value
        ? 'bg-z-primary shadow-z-tertiary'
        : 'bg-(--z-switch-unchecked-bg) shadow-z-tertiary',
])
const inlineTextClasses = computed(() => [
  model.value
    ? 'text-z-white'
    : disabled.value ? 'text-z-text-secondary' : 'text-(--z-switch-unchecked-color)',
  model.value ? 'pr-[calc(var(--thumb)+0.25rem)] pl-1' : 'pr-1 pl-[calc(var(--thumb)+0.25rem)]',
])
</script>

<template>
  <!-- 原生控件嵌套在标签内，整行保持同一点击目标 -->
  <!-- eslint-disable-next-line vue-a11y/label-has-for -->
  <label
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', blocked), ns.is('invalid', invalid),
      ns.is('checked', model), ns.is('loading', loading || pending),
    ]"
    v-bind="rootAttrs"
  >
    <span v-if="inactiveText && !inlinePrompt" :class="ns.e('inactive-text')">
      {{ inactiveText }}
    </span>
    <input
      v-bind="controlAttrs"
      :id="controlId"
      ref="input"
      :checked="model"
      :aria-describedby="describedBy"
      :aria-invalid="invalid || undefined"
      :required="required"
      :aria-required="ariaRequired"
      type="checkbox"
      role="switch"
      :class="ns.e('input')"
      class="peer"
      :aria-label="typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : label"
      :disabled="blocked"
      :aria-busy="loading || pending || undefined"
      @change="handleChange"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event); validate('blur')"
    >
    <span
      :class="[ns.e('track'), trackClasses]"
      :style="trackStyle"
    >
      <span v-if="inlinePrompt && inlineText" :class="[ns.e('inline-text'), inlineTextClasses]">
        <span class="min-w-0 truncate">{{ inlineText }}</span>
      </span>
      <span :class="ns.e('thumb')">
        <LoaderCircle v-if="loading" :class="ns.e('loading')" aria-hidden="true" />
      </span>
    </span>
    <span v-if="activeText && !inlinePrompt" :class="ns.e('active-text')">{{ activeText }}</span>
    <span v-else-if="label && !hasStateText" :class="ns.e('label')">
      {{ label }}
    </span>
  </label>
</template>
