import type { TextType } from '../types'

export const textColors = {
  default: 'text-z-text-secondary',
  primary: 'text-z-primary-text',
  success: 'text-z-success-text',
  info: 'text-z-info-text',
  warning: 'text-z-warning-text',
  danger: 'text-z-error-text',
} satisfies Record<TextType, string>
