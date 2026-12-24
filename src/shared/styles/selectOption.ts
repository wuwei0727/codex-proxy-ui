import type { ComponentSize } from '../types'
import { useNamespace } from '../composables/useNamespace'

const option = useNamespace('option')

export function getSelectOptionClasses(size: ComponentSize, disabled: boolean, selected: boolean, active: boolean) {
  return [
    option.b(),
    size !== 'default' && option.m(size),
    disabled
      ? option.m('disabled')
      : selected
        ? option.m('selected')
        : active && option.m('active'),
  ]
}
