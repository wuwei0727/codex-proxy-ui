<script setup lang="ts">
import type { ComponentSize } from '../../shared/types'
import { LoaderCircle } from '@lucide/vue'
import { computed, shallowRef, useAttrs, useTemplateRef } from 'vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { choiceLabelClasses } from '../../shared/styles/choice'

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
  '@container relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-[background-color,box-shadow] duration-z-base ease-z-enter',
  disabled.value
    ? 'bg-z-bg-container-disabled shadow-none'
    : invalid.value
      ? model.value ? 'bg-z-error' : 'bg-z-error-container shadow-[inset_0_0_0_1px_var(--z-color-error)]'
      : model.value
        ? 'bg-z-primary shadow-z-tertiary'
        : 'bg-(--z-switch-unchecked-bg) shadow-z-tertiary',
])
// 按轨道内容宽度平移，避免非整数缩放时滑块在收尾帧跳动。
const thumbClasses = computed(() => [
  'absolute top-0.5 left-0.5 z-10 size-(--thumb) rounded-full bg-z-white shadow-z-tertiary transition-transform duration-z-base ease-z-enter will-change-[translate]',
  model.value ? 'translate-x-[calc(100cqi-var(--thumb))]' : 'translate-x-0',
])
const inlineTextClasses = computed(() => [
  'pointer-events-none absolute inset-0 flex min-w-0 select-none items-center justify-center overflow-hidden text-[10px] leading-none font-heavy transition-[padding,color] duration-z-base ease-z-enter',
  model.value
    ? 'text-z-white'
    : disabled.value ? 'text-z-text-secondary' : 'text-(--z-switch-unchecked-color)',
  model.value ? 'pr-[calc(var(--thumb)+0.25rem)] pl-1' : 'pr-1 pl-[calc(var(--thumb)+0.25rem)]',
])
const inactiveTextClasses = computed(() => [
  'leading-none font-emphasis transition-colors duration-z-fast ease-z-standard',
  model.value ? 'text-z-text-secondary' : 'text-z-primary-text',
])
const activeTextClasses = computed(() => [
  'leading-none font-emphasis transition-colors duration-z-fast ease-z-standard',
  model.value ? 'text-z-primary-text' : 'text-z-text-secondary',
])
</script>

<template>
  <!-- 原生控件嵌套在标签内，整行保持同一点击目标 -->
  <!-- eslint-disable-next-line vue-a11y/label-has-for -->
  <label
    v-bind="rootAttrs"
    class="relative inline-flex items-center"
    :class="[
      ns.b(), ns.m(componentSize), ns.is('disabled', blocked), ns.is('invalid', invalid),
      ns.is('checked', model), ns.is('loading', loading || pending),
      choiceLabelClasses[componentSize],
      blocked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
    ]"
  >
    <span v-if="inactiveText && !inlinePrompt" :class="[ns.e('inactive-text'), inactiveTextClasses]">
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
      class="peer sr-only"
      :class="ns.e('input')"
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
      class="peer-focus-visible:ring-2 peer-focus-visible:ring-z-control-outline peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-z-bg-container"
    >
      <span v-if="inlinePrompt && inlineText" :class="[ns.e('inline-text'), inlineTextClasses]">
        <span class="min-w-0 truncate">{{ inlineText }}</span>
      </span>
      <span :class="[ns.e('thumb'), thumbClasses]" class="grid place-items-center">
        <LoaderCircle v-if="loading" class="size-3/4 animate-spin text-z-primary motion-reduce:animate-none" :class="ns.e('loading')" aria-hidden="true" />
      </span>
    </span>
    <span v-if="activeText && !inlinePrompt" :class="[ns.e('active-text'), activeTextClasses]">{{ activeText }}</span>
    <span v-else-if="label && !hasStateText" class="font-emphasis text-z-text" :class="ns.e('label')">
      {{ label }}
    </span>
  </label>
</template>
