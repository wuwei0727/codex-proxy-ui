import type { ComputedRef, Ref } from 'vue'
import type { ComponentSize } from '../types'
import { isEqual } from 'es-toolkit'
import { computed, provide, useAttrs, useSlots, watch } from 'vue'
import { formFieldKey } from '../../components/form/context'
import { useComponentSize } from './useComponentSize'
import { useFormDisabled } from './useFormDisabled'
import { useFormField } from './useFormField'

export type ChoiceValue = string | number | boolean

export interface ChoiceOption<Value = ChoiceValue> {
  value?: Value
  label?: ChoiceValue
  disabled?: boolean
  [key: string]: unknown
}

export interface ChoiceGroupProps<Value = ChoiceValue> {
  options?: readonly ChoiceOption<Value>[]
  props?: { value?: string, label?: string, disabled?: string }
  size?: ComponentSize | ''
  disabled?: boolean
  fill?: string
  textColor?: string
  ariaLabel?: string
  validateEvent?: boolean
}

export interface ChoiceGroupContext {
  size: ComputedRef<ComponentSize>
  disabled: ComputedRef<boolean>
  invalid: ComputedRef<boolean>
  button: ComputedRef<boolean>
  buttonStyle: ComputedRef<{ backgroundColor?: string, color?: string }>
}

export function useChoiceGroup<Value extends ChoiceValue | object>(
  props: Readonly<ChoiceGroupProps<Value> & { type: string }>,
  type: 'checkbox' | 'radio',
  root: Readonly<Ref<HTMLElement | null>>,
  model: Readonly<Ref<unknown>>,
) {
  const attrs = useAttrs()
  const slots = useSlots()
  const disabled = useFormDisabled(props)
  const size = useComponentSize(() => props.size || undefined)
  const { controlId, labelledBy, describedBy, ariaRequired, invalid, validate, controlAttrs, rootAttrs } = useFormField(attrs, () => props.validateEvent !== false, { labelable: false })
  // 整组只注册一个字段，必填的复选框组不能让每一个选项都变成必选。
  provide(formFieldKey, null)
  watch(model, (value, previous) => {
    if (!isEqual(value, previous))
      validate('change')
  })
  const button = computed(() => props.type === 'button' && !slots.default)
  const buttonStyle = computed(() => ({ backgroundColor: props.fill, color: props.textColor }))
  const options = computed(() => {
    const { value = 'value', label = 'label', disabled = 'disabled' } = props.props ?? {}
    return (props.options ?? []).map((option) => {
      const { [value]: key, [label]: title, [disabled]: blocked, ...rest } = option
      return {
        ...rest,
        value: key as Value,
        label: title as ChoiceValue,
        disabled: blocked as boolean | undefined,
      }
    })
  })

  function focus() {
    const selector = `input[type="${type}"]:not([disabled])`
    const target = root.value?.querySelector<HTMLInputElement>(`${selector}:checked`) ?? root.value?.querySelector<HTMLInputElement>(selector)
    target?.focus({ preventScroll: true })
  }

  function blur() {
    const active = root.value?.ownerDocument.activeElement
    if (active instanceof HTMLElement && root.value?.contains(active))
      active.blur()
  }

  function handleFocusOut(event: FocusEvent) {
    if (!(event.relatedTarget instanceof Node && root.value?.contains(event.relatedTarget)))
      validate('blur')
  }

  const groupAttrs = computed(() => ({
    ...rootAttrs.value,
    ...controlAttrs.value,
    'id': controlId.value,
    'role': type === 'radio'
      ? 'radiogroup'
      : 'group',
    'tabindex': -1,
    'aria-label': props.ariaLabel || (labelledBy.value
      ? undefined
      : `${type}-group`),
    'aria-labelledby': typeof attrs['aria-labelledby'] === 'string'
      ? attrs['aria-labelledby']
      : props.ariaLabel ? undefined : labelledBy.value,
    'aria-describedby': describedBy.value,
    'aria-invalid': invalid.value || undefined,
    'aria-required': type === 'radio'
      ? ariaRequired.value
      : undefined,
    'aria-disabled': disabled.value || undefined,
  }))

  return {
    context: {
      size,
      disabled,
      invalid,
      button,
      buttonStyle,
    },
    options,
    groupAttrs,
    focus,
    blur,
    handleFocusOut,
  }
}

export function choiceButtonClasses(size: ComponentSize, checked: boolean, invalid: boolean | undefined, disabled: boolean) {
  return [
    'rounded-z font-emphasis transition-colors duration-z-fast has-focus-visible:ring-2 has-focus-visible:ring-z-control-outline',
    { small: 'min-h-z-control-sm px-2', default: 'min-h-z-control px-3', large: 'min-h-z-control-lg px-4' }[size],
    invalid
      ? checked ? 'bg-z-error text-z-white' : 'bg-z-error-container text-z-error'
      : checked
        ? 'bg-z-primary text-z-text-light-solid'
        : ['bg-z-fill-quaternary text-z-text', !disabled && 'hover:bg-z-fill-secondary'],
  ]
}
