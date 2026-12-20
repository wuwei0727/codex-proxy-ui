import type { Ref } from 'vue'
import type { ButtonTarget } from '../../../shared/composables/useButtonControl'
import type { ButtonProps } from '../types'
import { computed } from 'vue'
import { useButtonControl } from '../../../shared/composables/useButtonControl'
import { buttonSizes } from '../styles/button'

export function useButton(
  props: ButtonProps,
  emit: (event: 'click', e: MouseEvent) => void,
  button: Readonly<Ref<ButtonTarget | null>>,
) {
  const control = useButtonControl(props, emit, button)
  const dimensions = computed(() => buttonSizes[control.size.value])
  const shape = computed(() => {
    if (props.circle || props.square)
      return dimensions.value.square
    if (control.variant.value === 'link')
      return 'h-auto p-0.5'
    return dimensions.value.normal
  })
  return { ...control, dimensions, shape }
}
