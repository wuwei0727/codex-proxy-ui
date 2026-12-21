import type { ComponentPublicInstance, Ref } from 'vue'
import type { ButtonBaseProps } from '../../components/button/types'
import { computed, inject } from 'vue'
import { buttonGroupKey } from '../../components/button/context'
import { configProviderKey } from '../../components/config-provider/context'
import { formKey } from '../../components/form/context'
import { buttonColor } from '../styles/button'
import { useComponentSize } from './useComponentSize'
import { useFormDisabled } from './useFormDisabled'
import { useNamespace } from './useNamespace'

export type ButtonTarget = HTMLElement | ComponentPublicInstance

export function useButtonControl(
  props: ButtonBaseProps,
  emit: (event: 'click', e: MouseEvent) => void,
  button: Readonly<Ref<ButtonTarget | null>>,
  iconOnly = false,
) {
  const ns = useNamespace(iconOnly ? 'icon-button' : 'button')
  const form = inject(formKey, null)
  const group = inject(buttonGroupKey, null)
  const config = iconOnly
    ? null
    : inject(configProviderKey, null)
  const buttonConfig = computed(() => config?.value.button)
  const size = useComponentSize(() => props.size || group?.size)
  const buttonType = computed(() => props.type || group?.type || buttonConfig.value?.type || '')
  const disabled = useFormDisabled(props)
  const blocked = computed(() => disabled.value || props.loading)
  const type = computed(() => buttonType.value || 'default')
  const variant = computed(() => {
    if (props.link)
      return 'link'
    if (props.text)
      return 'text'
    if (props.plain)
      return 'plain'
    if (props.text === undefined && buttonConfig.value?.text)
      return 'text'
    if (props.plain === undefined && buttonConfig.value?.plain)
      return 'plain'
    return 'solid'
  })

  const element = computed<HTMLElement | null>(() => {
    const target = button.value
    return target && '$el' in target
      ? target.$el
      : target
  })

  function stopActivation(event: MouseEvent) {
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  function handleClick(event: MouseEvent) {
    if (blocked.value)
      return stopActivation(event)
    if (props.nativeType === 'reset')
      form?.resetFields()
    emit('click', event)
  }

  const attributes = computed(() => ({
    ...(props.tag === 'button'
      ? { type: props.nativeType, disabled: blocked.value, autofocus: props.autofocus }
      : blocked.value
        ? { tabindex: -1, onClickCapture: stopActivation }
        : {}),
    'aria-disabled': blocked.value || undefined,
    'aria-busy': props.loading || undefined,
    'onClick': handleClick,
  }))

  const surface = computed(() => [
    ns.b(),
    ns.m(type.value),
    ns.m(variant.value),
    size.value !== 'default' && ns.m(size.value),
    ns.is('disabled', !!disabled.value),
    ns.is('loading', props.loading),
    ns.is('circle', props.circle),
    ns.is('round', props.round ?? buttonConfig.value?.round),
    ns.is('dashed', props.dashed ?? buttonConfig.value?.dashed),
    ns.is('bg', variant.value === 'text' && props.bg),
    ns.is('custom', !!props.color),
  ])
  const style = computed(() => props.color
    ? buttonColor(props.color, !!props.dark)
    : undefined)
  const exposed = {
    ref: element,
    element,
    size,
    type: buttonType,
    disabled,
    focus: () => element.value?.focus(),
    blur: () => element.value?.blur(),
  }
  return {
    ns,
    size,
    attributes,
    surface,
    style,
    exposed,
    buttonConfig,
  }
}
