import type { ButtonType, ButtonVariant } from '../types'

const solidShadow = 'shadow-z-button enabled:active:shadow-z-button-active'
const semanticClasses: Record<Exclude<ButtonType, 'default'>, Record<ButtonVariant, string>> = {
  primary: {
    solid: 'bg-(--z-button-primary-bg) text-(--z-button-primary-color) hover:bg-(--z-button-primary-hover-bg) active:bg-(--z-button-primary-active-bg)',
    plain: 'bg-z-primary-container text-z-primary-on-container shadow-none hover:bg-z-primary-container-hover active:bg-z-primary-container-hover',
    text: 'bg-transparent text-z-primary-text shadow-none hover:bg-z-primary-container-hover active:bg-z-primary-container-hover',
    link: 'bg-transparent text-z-primary-text shadow-none hover:underline active:text-z-primary-active',
  },
  success: {
    solid: 'bg-z-success text-z-white hover:bg-z-success-hover active:bg-z-success-active',
    plain: 'bg-z-success-container text-z-success-on-container shadow-none hover:bg-z-success-container-hover active:bg-z-success-container-active',
    text: 'bg-transparent text-z-success-text shadow-none hover:bg-z-success-container-hover active:bg-z-success-container-active',
    link: 'bg-transparent text-z-success-text shadow-none hover:underline',
  },
  info: {
    solid: 'bg-z-info text-z-white hover:bg-z-info-hover active:bg-z-info-active',
    plain: 'bg-z-info-container text-z-info-on-container shadow-none hover:bg-z-info-container-hover active:bg-z-info-container-active',
    text: 'bg-transparent text-z-info-text shadow-none hover:bg-z-info-container-hover active:bg-z-info-container-active',
    link: 'bg-transparent text-z-info-text shadow-none hover:underline',
  },
  warning: {
    solid: 'bg-z-warning text-z-white hover:bg-z-warning-hover active:bg-z-warning-active',
    plain: 'bg-z-warning-container text-z-warning-on-container shadow-none hover:bg-z-warning-container-hover active:bg-z-warning-container-active',
    text: 'bg-transparent text-z-warning-text shadow-none hover:bg-z-warning-container-hover active:bg-z-warning-container-active',
    link: 'bg-transparent text-z-warning-text shadow-none hover:underline',
  },
  danger: {
    solid: 'bg-z-error text-z-white hover:bg-z-error-hover active:bg-z-error-active',
    plain: 'bg-z-error-container text-z-error-on-container shadow-none hover:bg-z-error-container-hover active:bg-z-error-container-active',
    text: 'bg-transparent text-z-error-text shadow-none hover:bg-z-error-container-hover hover:text-z-error-on-container active:bg-z-error-container-active active:text-z-error-on-container',
    link: 'bg-transparent text-z-error-text shadow-none hover:underline',
  },
}

export function buttonSurface(type: ButtonType, variant: ButtonVariant, icon = false) {
  if (type !== 'default')
    return variant === 'solid' ? [semanticClasses[type].solid, solidShadow] : semanticClasses[type][variant]
  if (variant === 'link')
    return 'bg-transparent text-z-text-secondary shadow-none hover:text-z-text hover:underline'

  const feedback = icon
    ? 'hover:bg-z-icon-button-secondary-hover-bg active:bg-z-icon-button-secondary-active-bg'
    : 'hover:bg-z-button-secondary-hover-bg active:bg-z-button-secondary-active-bg'
  const background = icon ? 'bg-z-icon-button-secondary-bg' : 'bg-z-button-secondary-bg'
  if (variant === 'solid')
    return [feedback, background, solidShadow, icon ? 'text-z-text-secondary hover:text-z-text' : 'text-z-text']
  if (variant === 'plain')
    return [feedback, background, 'text-z-text-secondary shadow-none hover:text-z-text aria-pressed:bg-z-bg-text-active']
  return [feedback, 'bg-transparent text-z-text-secondary shadow-none hover:text-z-text']
}
