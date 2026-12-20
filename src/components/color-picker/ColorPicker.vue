<script setup lang="ts">
import type { ComponentClass, ComponentSize } from '../../shared/types'
import { Check, ChevronDown } from '@lucide/vue'
import { clamp } from 'es-toolkit'
import { computed, provide, shallowRef, useAttrs, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'

import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { normalizeHexColor } from '../../shared/utils/color'
import { isComposingKey } from '../../shared/utils/keyboard'
import Button from '../button/Button.vue'
import { formFieldKey } from '../form/context'
import Input from '../input/Input.vue'
import Popover from '../popover/Popover.vue'
import { formatRgbaColor, hexToHsva, hsvaToHex, normalizePickerHexColor, parseRgbaColor, rgbaToHexColor } from './utils/color'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    size?: ComponentSize
    popperClass?: ComponentClass
    validateEvent?: boolean
    predefine?: readonly string[]
    showAlpha?: boolean
    disabled?: boolean
  }>(),
  {
    validateEvent: true,
    popperClass: undefined,
    predefine: () => [],
    showAlpha: false,
    disabled: undefined,
  },
)
const emit = defineEmits<{ change: [value: string], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()

const ns = useNamespace('color-picker')
const componentSize = useComponentSize(() => props.size)
const disabled = useFormDisabled(props)

const locale = useLocale()

const attrs = useAttrs()
const controlLabel = computed(() => typeof attrs['aria-label'] === 'string'
  ? attrs['aria-label']
  : locale.value.colorPicker.label)
const { controlId, invalid, describedBy, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(attrs, () => props.validateEvent)
const inputErrorId = computed(() => `${controlId.value}-input-error`)
provide(formFieldKey, null)
const triggerRef = useTemplateRef<HTMLButtonElement>('trigger')
defineExpose({
  focus: () => triggerRef.value?.focus(),
  blur: () => triggerRef.value?.blur(),
})

const model = defineModel<string>({ required: true })
const open = shallowRef(false)
const hue = shallowRef(0)
const saturation = shallowRef(100)
const brightness = shallowRef(100)
const alpha = shallowRef(0.5)
const customInput = shallowRef('')
const svPanel = useTemplateRef<HTMLElement>('svPanel')
const hueSlider = useTemplateRef<HTMLElement>('hueSlider')
const alphaSlider = useTemplateRef<HTMLElement>('alphaSlider')

const normalizedModel = computed(
  () => normalizePickerHexColor(model.value, props.showAlpha) ?? (props.showAlpha ? '#60A5FA80' : '#2563EB'),
)
const triggerSwatchStyle = computed(() =>
  props.showAlpha
    ? {
        backgroundImage: `linear-gradient(${normalizedModel.value}, ${normalizedModel.value}), conic-gradient(#d8dee8 25%, #fff 0 50%, #d8dee8 0 75%, #fff 0)`,
        backgroundSize: '100% 100%, 8px 8px',
      }
    : { backgroundColor: normalizedModel.value },
)
const draftColor = computed(() =>
  hsvaToHex(
    {
      h: hue.value,
      s: saturation.value,
      v: brightness.value,
      a: alpha.value,
    },
    props.showAlpha,
  ),
)
const hueColor = computed(() => `hsl(${hue.value} 100% 50%)`)
const svCursorStyle = computed(() => ({
  left: `${saturation.value}%`,
  top: `${100 - brightness.value}%`,
}))
const hueThumbStyle = computed(() => ({ top: `${(hue.value / 360) * 100}%` }))
const alphaThumbStyle = computed(() => ({ left: `${alpha.value * 100}%` }))
const alphaTrackStyle = computed(() => {
  const hex = draftColor.value
  const red = Number.parseInt(hex.slice(1, 3), 16)
  const green = Number.parseInt(hex.slice(3, 5), 16)
  const blue = Number.parseInt(hex.slice(5, 7), 16)
  return {
    backgroundImage: `linear-gradient(to right, rgb(${red} ${green} ${blue} / 0), rgb(${red} ${green} ${blue} / 1)), conic-gradient(#d8dee8 25%, #fff 0 50%, #d8dee8 0 75%, #fff 0)`,
    backgroundSize: '100% 100%, 8px 8px',
  }
})
const inputValid = computed(() =>
  props.showAlpha
    ? Boolean(parseRgbaColor(customInput.value))
    : Boolean(normalizeHexColor(customInput.value)),
)
const inputError = computed(() =>
  customInput.value && !inputValid.value
    ? props.showAlpha
      ? locale.value.colorPicker.rgbaError
      : locale.value.colorPicker.hexError
    : undefined,
)

watch(disabled, (value) => {
  if (value)
    open.value = false
})

watch(open, (isOpen) => {
  if (isOpen)
    resetDraft(normalizedModel.value)
})

watch(() => props.showAlpha, () => resetDraft(normalizedModel.value))
watch(model, (value) => {
  if (!open.value)
    resetDraft(value)
})

function resetDraft(value: string) {
  const color = hexToHsva(normalizePickerHexColor(value, props.showAlpha) ?? '') ?? {
    h: 213,
    s: 62,
    v: 98,
    a: props.showAlpha ? 0.5 : 1,
  }
  hue.value = color.h
  saturation.value = color.s
  brightness.value = color.v
  alpha.value = props.showAlpha ? color.a : 1
  syncInput()
}

function syncInput() {
  customInput.value = props.showAlpha
    ? (formatRgbaColor(draftColor.value) ?? '')
    : (normalizeHexColor(draftColor.value) ?? '')
}

function updateSaturationBrightness(event: PointerEvent) {
  const panel = svPanel.value
  if (!panel)
    return

  const bounds = panel.getBoundingClientRect()
  saturation.value = clamp(((event.clientX - bounds.left) / bounds.width) * 100, 0, 100)
  brightness.value = clamp(100 - ((event.clientY - bounds.top) / bounds.height) * 100, 0, 100)
  syncInput()
}

function startSaturationBrightness(event: PointerEvent) {
  if (disabled.value)
    return
  event.preventDefault()
  svPanel.value?.setPointerCapture(event.pointerId)
  updateSaturationBrightness(event)
}

function updateHue(event: PointerEvent) {
  const slider = hueSlider.value
  if (!slider)
    return

  const bounds = slider.getBoundingClientRect()
  hue.value = clamp(((event.clientY - bounds.top) / bounds.height) * 360, 0, 360)
  syncInput()
}

function startHue(event: PointerEvent) {
  if (disabled.value)
    return
  event.preventDefault()
  hueSlider.value?.setPointerCapture(event.pointerId)
  updateHue(event)
}

function handleSaturationBrightnessKeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 5 : 1
  if (event.key === 'ArrowLeft')
    saturation.value = clamp(saturation.value - step, 0, 100)
  else if (event.key === 'ArrowRight')
    saturation.value = clamp(saturation.value + step, 0, 100)
  else if (event.key === 'ArrowUp')
    brightness.value = clamp(brightness.value + step, 0, 100)
  else if (event.key === 'ArrowDown')
    brightness.value = clamp(brightness.value - step, 0, 100)
  else return

  event.preventDefault()
  syncInput()
}

function handleHueKeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 10 : 1
  if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
    hue.value = clamp(hue.value - step, 0, 360)
  else if (event.key === 'ArrowDown' || event.key === 'ArrowRight')
    hue.value = clamp(hue.value + step, 0, 360)
  else return

  event.preventDefault()
  syncInput()
}

function updateAlpha(event: PointerEvent) {
  const slider = alphaSlider.value
  if (!slider)
    return

  const bounds = slider.getBoundingClientRect()
  alpha.value = clamp((event.clientX - bounds.left) / bounds.width, 0, 1)
  syncInput()
}

function startAlpha(event: PointerEvent) {
  if (disabled.value)
    return
  event.preventDefault()
  alphaSlider.value?.setPointerCapture(event.pointerId)
  updateAlpha(event)
}

function handleAlphaKeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 0.1 : 0.01
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown')
    alpha.value = clamp(alpha.value - step, 0, 1)
  else if (event.key === 'ArrowRight' || event.key === 'ArrowUp')
    alpha.value = clamp(alpha.value + step, 0, 1)
  else return

  event.preventDefault()
  syncInput()
}

function updateFromInput() {
  const inputColor = normalizedInputColor()
  const color = inputColor
    ? hexToHsva(inputColor)
    : null
  if (!color)
    return

  hue.value = color.h
  saturation.value = color.s
  brightness.value = color.v
  alpha.value = props.showAlpha ? color.a : 1
  syncInput()
}

function choosePreset(value: string) {
  const normalized = normalizePickerHexColor(value, props.showAlpha)
  if (normalized)
    resetDraft(normalized)
}

function isPresetSelected(value: string) {
  const normalized = normalizePickerHexColor(value, props.showAlpha)
  return normalized?.slice(0, 7) === draftColor.value.slice(0, 7)
}

function presetCheckClass(value: string) {
  const normalized = normalizePickerHexColor(value, props.showAlpha)
  if (!normalized)
    return 'text-white'

  const red = Number.parseInt(normalized.slice(1, 3), 16)
  const green = Number.parseInt(normalized.slice(3, 5), 16)
  const blue = Number.parseInt(normalized.slice(5, 7), 16)
  const brightness = red * 0.299 + green * 0.587 + blue * 0.114

  return brightness > 160
    ? 'text-[#0f172a]'
    : 'text-white'
}

function onInputEnter(event: KeyboardEvent) {
  if (isComposingKey(event))
    return
  event.preventDefault()
  confirm()
}

function confirm() {
  if (disabled.value)
    return
  updateFromInput()
  const normalized = normalizedInputColor()
  if (!normalized)
    return

  model.value = normalized
  emit('change', normalized)
  validate('change')
  open.value = false
}

function normalizedInputColor() {
  if (!props.showAlpha)
    return normalizeHexColor(customInput.value)

  const rgba = parseRgbaColor(customInput.value)
  return rgba
    ? rgbaToHexColor(rgba)
    : null
}
</script>

<template>
  <Popover
    v-bind="rootAttrs" v-model="open" class="p-0.75"
    :class="[ns.b(), ns.m(componentSize), ns.is('open', open), ns.is('disabled', disabled), ns.is('invalid', invalid)]"
    placement="bottom-start" :disabled="disabled" :popper-class="popperClass"
  >
    <template #reference>
      <button
        v-bind="controlAttrs"
        :id="controlId"
        ref="trigger"
        type="button"
        :class="[ns.e('trigger'), { small: 'size-7', default: 'size-8', large: 'size-10' }[componentSize], invalid && !disabled && 'ring-2 ring-z-error ring-offset-1']"
        class="group inline-flex items-center justify-center rounded-sm border-0 bg-transparent p-0 outline-none transition-opacity duration-z-fast ease-z-standard hover:opacity-90 focus-visible:ring-2 focus-visible:ring-z-control-outline disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="disabled"
        :aria-label="controlLabel"
        :aria-describedby="describedBy"
        :aria-invalid="invalid || undefined"
        :aria-required="ariaRequired"
        aria-haspopup="dialog"
        :aria-expanded="open"
        @focus="emit('focus', $event)"
        @blur="emit('blur', $event); !open && validate('blur')"
      >
        <span
          class="relative flex size-full items-center justify-center overflow-hidden rounded-sm"
          :style="triggerSwatchStyle"
          :class="ns.e('swatch')"
        >
          <ChevronDown :class="ns.e('arrow')" class="relative size-3.5 text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.65)]" />
        </span>
      </button>
    </template>

    <div class="grid w-76 max-w-full grid-cols-[minmax(0,1fr)] gap-3 p-3" role="dialog" :class="ns.e('panel')" :aria-label="controlLabel">
      <div class="grid h-43 grid-cols-[1fr_14px] gap-2">
        <div
          ref="svPanel"
          :class="ns.e('sv')"
          class="base-color-picker__sv relative touch-none overflow-hidden rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-z-control-outline"
          :style="{ backgroundColor: hueColor }"
          role="slider"
          tabindex="0"
          :aria-label="locale.colorPicker.saturationBrightness"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="Math.round(saturation)"
          :aria-valuetext="locale.colorPicker.saturationBrightnessValue(Math.round(saturation), Math.round(brightness))"
          @pointerdown="startSaturationBrightness"
          @pointermove="event => svPanel?.hasPointerCapture(event.pointerId) && updateSaturationBrightness(event)"
          @keydown="handleSaturationBrightnessKeydown"
        >
          <span
            class="absolute z-1 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_3px_#00000080]"
            :style="svCursorStyle"
            :class="ns.e('sv-cursor')"
          />
        </div>

        <div
          ref="hueSlider"
          :class="ns.e('hue')"
          class="base-color-picker__hue relative touch-none rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-z-control-outline"
          role="slider"
          tabindex="0"
          :aria-label="locale.colorPicker.hue"
          aria-orientation="vertical"
          aria-valuemin="0"
          aria-valuemax="360"
          :aria-valuenow="Math.round(hue)"
          @pointerdown="startHue"
          @pointermove="event => hueSlider?.hasPointerCapture(event.pointerId) && updateHue(event)"
          @keydown="handleHueKeydown"
        >
          <span
            class="absolute left-1/2 h-1.5 w-4.5 -translate-x-1/2 -translate-y-1/2 rounded-xs bg-white shadow-[0_0_0_1px_#64748b,0_1px_2px_#0000004d]"
            :style="hueThumbStyle"
            :class="ns.e('hue-thumb')"
          />
        </div>
      </div>

      <div v-if="showAlpha" class="grid grid-cols-[1fr_36px] items-center gap-2">
        <div
          ref="alphaSlider"
          :class="ns.e('alpha')"
          class="base-color-picker__alpha relative h-3 touch-none rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-z-control-outline"
          :style="alphaTrackStyle"
          role="slider"
          tabindex="0"
          :aria-label="locale.colorPicker.opacity"
          aria-orientation="horizontal"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="Math.round(alpha * 100)"
          :aria-valuetext="locale.colorPicker.opacityValue(Math.round(alpha * 100))"
          @pointerdown="startAlpha"
          @pointermove="event => alphaSlider?.hasPointerCapture(event.pointerId) && updateAlpha(event)"
          @keydown="handleAlphaKeydown"
        >
          <span
            class="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_3px_#00000080]"
            :style="alphaThumbStyle"
            :class="ns.e('alpha-thumb')"
          />
        </div>
        <span class="text-right font-mono text-z-xs tabular-nums text-z-text-secondary" :class="ns.e('alpha-value')">
          {{ Math.round(alpha * 100) }}%
        </span>
      </div>

      <div v-if="predefine.length > 0" class="flex flex-wrap gap-2" role="radiogroup" :class="ns.e('presets')" :aria-label="locale.colorPicker.presets">
        <button
          v-for="color in predefine"
          :key="color"
          type="button"
          class="relative flex size-6.5 items-center justify-center rounded-sm border-0 outline-none transition-[scale] duration-z-fast ease-z-standard motion-safe:hover:scale-105 focus-visible:ring-2 focus-visible:ring-z-control-outline focus-visible:ring-offset-2 focus-visible:ring-offset-z-bg-container"
          :style="{ backgroundColor: color }"
          role="radio"
          :aria-label="color"
          :class="[ns.e('preset'), ns.is('selected', isPresetSelected(color))]"
          :aria-checked="isPresetSelected(color)"
          @click="choosePreset(color)"
        >
          <Check
            v-if="isPresetSelected(color)"
            class="size-3.5 drop-shadow-[0_1px_2px_rgb(0_0_0/0.2)]"
            :class="presetCheckClass(color)"
          />
        </button>
      </div>

      <div class="flex items-start gap-2" :class="ns.e('footer')">
        <div class="min-w-0 flex-1">
          <Input
            v-model="customInput"
            :class="ns.e('input')"
            class="rounded-z bg-z-fill-tertiary!"
            :aria-label="showAlpha ? locale.colorPicker.rgba : locale.colorPicker.hex"
            :placeholder="showAlpha ? 'rgba(96, 165, 250, 1)' : '#2563EB'"
            autocomplete="off"
            :disabled="disabled"
            :aria-invalid="Boolean(inputError) || undefined"
            :aria-describedby="inputError ? inputErrorId : undefined"
            @change="updateFromInput"
            @keydown.enter="onInputEnter"
          />
          <p
            v-if="inputError"
            :id="inputErrorId"
            :class="ns.e('error')"
            class="mt-1.5 mb-0 text-xs font-emphasis text-z-error-text"
            aria-live="polite"
          >
            {{ inputError }}
          </p>
        </div>
        <Button type="primary" :class="ns.e('confirm')" :disabled="disabled || !inputValid" @click="confirm">
          {{ locale.common.confirm }}
        </Button>
      </div>
    </div>
  </Popover>
</template>

<style scoped>
.base-color-picker__sv::before,
.base-color-picker__sv::after {
  position: absolute;
  inset: 0;
  content: '';
}

.base-color-picker__sv::before {
  background: linear-gradient(to right, #fff, transparent);
}

.base-color-picker__sv::after {
  background: linear-gradient(to top, #000, transparent);
}

.base-color-picker__hue {
  background: linear-gradient(
    to bottom,
    #f00 0%,
    #ff0 16.67%,
    #0f0 33.33%,
    #0ff 50%,
    #00f 66.67%,
    #f0f 83.33%,
    #f00 100%
  );
}
</style>
