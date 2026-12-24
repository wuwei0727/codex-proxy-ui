import type { ComponentSize } from '../types'
import { useNamespace } from '../composables/useNamespace'

const field = useNamespace('field')

interface InputStyleOptions {
  open?: boolean
  inset?: 'text' | 'item'
  trailing?: boolean
  focus?: 'within' | 'visible'
}

export function getInputClasses(size: ComponentSize, disabled: boolean, invalid: boolean, { open = false, inset = 'text', trailing = false, focus = 'within' }: InputStyleOptions = {}) {
  return [
    field.b(),
    size !== 'default' && field.m(size),
    inset === 'item'
      ? field.m('item')
      : trailing && field.m('trailing'),
    disabled && field.m('disabled'),
    !disabled && invalid && field.m('invalid'),
    !disabled && open && field.m('open'),
    !disabled && !open && focus === 'visible' && field.m('focus-visible'),
  ]
}

export const inputTagClass = 'bg-(--z-input-tag-bg)!'

export function getInputTagClass(type = 'default', effect = 'light') {
  return type === 'default' && effect === 'light' && inputTagClass
}

export const inputPlaceholderClass = field.e('placeholder')
export const inputFieldClass = field.e('input')
export const clearButtonClass = field.e('clear')
