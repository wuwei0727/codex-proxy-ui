import type { Component } from 'vue'
import type { ComponentSize } from '../../shared/types'
import type Button from './Button.vue'
import type ButtonGroup from './components/ButtonGroup.vue'

export type ButtonType = 'default' | 'primary' | 'success' | 'info' | 'warning' | 'danger' | '' | 'text'
export type ButtonVariant = 'solid' | 'plain' | 'text' | 'link'
export type ButtonNativeType = 'button' | 'submit' | 'reset'

export interface ButtonGroupProps {
  size?: ComponentSize
  type?: ButtonType
  direction?: 'horizontal' | 'vertical'
}

export type ButtonGroupSlots = InstanceType<typeof ButtonGroup>['$slots']
export type ButtonGroupInstance = InstanceType<typeof ButtonGroup>

export interface ButtonBaseProps {
  type?: ButtonType
  size?: ComponentSize | ''
  plain?: boolean
  text?: boolean
  bg?: boolean
  link?: boolean
  round?: boolean
  circle?: boolean
  dashed?: boolean
  icon?: string | Component
  loadingIcon?: string | Component
  loading?: boolean
  disabled?: boolean
  autofocus?: boolean
  nativeType?: ButtonNativeType
  color?: string
  dark?: boolean
  tag?: string | Component
  /** 兼容既有调用，显式的 link、text、plain 优先。 */
  variant?: ButtonVariant
}

export interface ButtonProps extends ButtonBaseProps {
  autoInsertSpace?: boolean
  iconPosition?: 'left' | 'right'
  square?: boolean
}
export type ButtonConfigContext = Pick<ButtonProps, 'type' | 'plain' | 'text' | 'round' | 'dashed' | 'autoInsertSpace'>
export type ButtonEmits = InstanceType<typeof Button>['$emit']
export type ButtonSlots = InstanceType<typeof Button>['$slots']
export type ButtonInstance = InstanceType<typeof Button>
