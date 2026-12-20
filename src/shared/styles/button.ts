import type { ButtonBaseProps, ButtonType } from '../../components/button/types'
import { textColors } from './text'

const solidShadow = 'shadow-z-button enabled:active:shadow-z-button-active'
type ButtonVariant = 'solid' | 'plain' | 'text' | 'link'
type SemanticType = Exclude<ButtonType, '' | 'default'>
const semanticClasses: Record<SemanticType, Record<ButtonVariant, string>> = {
  primary: {
    solid: 'bg-(--z-button-primary-bg) text-(--z-button-primary-color) hover:bg-(--z-button-primary-hover-bg) active:bg-(--z-button-primary-active-bg)',
    plain: 'bg-z-primary-container text-z-primary-on-container shadow-none hover:bg-z-primary-container-hover active:bg-z-primary-container-hover',
    text: 'bg-transparent text-z-primary-text shadow-none hover:bg-z-primary-container-hover active:bg-z-primary-container-hover',
    link: 'bg-transparent text-z-primary-text shadow-none hover:text-z-primary-text-hover active:text-z-primary-text-active',
  },
  success: {
    solid: 'bg-z-success text-z-white hover:bg-z-success-hover active:bg-z-success-active',
    plain: 'bg-z-success-container text-z-success-on-container shadow-none hover:bg-z-success-container-hover active:bg-z-success-container-active',
    text: 'bg-transparent text-z-success-text shadow-none hover:bg-z-success-container-hover active:bg-z-success-container-active',
    link: 'bg-transparent text-z-success-text shadow-none hover:text-z-success-text-hover active:text-z-success-text-active',
  },
  info: {
    solid: 'bg-z-info text-z-white hover:bg-z-info-hover active:bg-z-info-active',
    plain: 'bg-z-info-container text-z-info-on-container shadow-none hover:bg-z-info-container-hover active:bg-z-info-container-active',
    text: 'bg-transparent text-z-info-text shadow-none hover:bg-z-info-container-hover active:bg-z-info-container-active',
    link: 'bg-transparent text-z-info-text shadow-none hover:text-z-info-text-hover active:text-z-info-text-active',
  },
  warning: {
    solid: 'bg-z-warning text-z-white hover:bg-z-warning-hover active:bg-z-warning-active',
    plain: 'bg-z-warning-container text-z-warning-on-container shadow-none hover:bg-z-warning-container-hover active:bg-z-warning-container-active',
    text: 'bg-transparent text-z-warning-text shadow-none hover:bg-z-warning-container-hover active:bg-z-warning-container-active',
    link: 'bg-transparent text-z-warning-text shadow-none hover:text-z-warning-text-hover active:text-z-warning-text-active',
  },
  danger: {
    solid: 'bg-z-error text-z-white hover:bg-z-error-hover active:bg-z-error-active',
    plain: 'bg-z-error-container text-z-error-on-container shadow-none hover:bg-z-error-container-hover active:bg-z-error-container-active',
    text: 'bg-transparent text-z-error-text shadow-none hover:bg-z-error-container-hover hover:text-z-error-on-container active:bg-z-error-container-active active:text-z-error-on-container',
    link: 'bg-transparent text-z-error-text shadow-none hover:text-z-error-text-hover active:text-z-error-text-active',
  },
}

export function buttonSurface(type: SemanticType | 'default', variant: ButtonVariant, disabled: boolean, props: ButtonBaseProps, icon: boolean) {
  const text = variant === 'text'
  const transparent = variant === 'link' || (text && !props.bg)
  if (disabled) {
    return [
      'shadow-none',
      props.color ? 'text-(--btn-muted)' : 'text-z-text-disabled',
      transparent ? 'bg-transparent' : 'bg-z-bg-container-disabled',
    ]
  }

  if (props.color && variant === 'solid')
    return [solidShadow, 'bg-(--btn-color) text-white hover:bg-(--btn-hover) active:bg-(--btn-active) supports-[color:contrast-color(black)]:text-[contrast-color(var(--btn-color))]']
  if (props.color && variant === 'plain')
    return 'bg-(--btn-subtle) text-(--btn-color) shadow-none hover:bg-(--btn-color) hover:text-white active:bg-(--btn-active) active:text-white'
  if (props.color && variant === 'link')
    return 'bg-transparent text-(--btn-color) shadow-none hover:text-(--btn-hover) active:text-(--btn-active)'

  if (text && (props.bg || props.color)) {
    return [
      props.color ? 'text-(--btn-color) hover:text-(--btn-hover) active:text-(--btn-active)' : textColors[type],
      props.bg ? 'bg-z-fill-tertiary hover:bg-z-fill-secondary active:bg-z-bg-text-active' : 'bg-transparent hover:bg-z-bg-text-hover active:bg-z-bg-text-active',
    ]
  }
  if (type !== 'default') {
    return variant === 'solid'
      ? [semanticClasses[type].solid, solidShadow]
      : semanticClasses[type][variant]
  }
  if (variant === 'link')
    return 'bg-transparent text-z-text-secondary shadow-none hover:text-z-text active:text-z-text-secondary'

  const feedback = icon
    ? 'hover:bg-z-icon-button-secondary-hover-bg active:bg-z-icon-button-secondary-active-bg'
    : 'hover:bg-z-button-secondary-hover-bg active:bg-z-button-secondary-active-bg'
  const background = icon ? 'bg-z-icon-button-secondary-bg' : 'bg-z-button-secondary-bg'
  if (variant === 'solid') {
    return [
      feedback,
      background,
      solidShadow,
      icon ? 'text-z-text-secondary hover:text-z-text' : 'text-z-text',
    ]
  }
  if (variant === 'plain')
    return [feedback, background, 'text-z-text-secondary shadow-none hover:text-z-text aria-pressed:bg-z-bg-text-active']
  return [feedback, 'bg-transparent text-z-text-secondary shadow-none hover:text-z-text']
}

// 交给浏览器混色，使 var() 随当前主题作用域即时更新。
export function buttonColor(color: string, dark: boolean) {
  const tint = dark ? 'rgb(20 20 20)' : 'white'
  const shade = dark ? 'white' : 'rgb(20 20 20)'
  return {
    '--btn-color': color,
    '--btn-hover': `color-mix(in srgb, var(--btn-color), ${tint} 30%)`,
    '--btn-active': `color-mix(in srgb, var(--btn-color), ${shade} 20%)`,
    '--btn-muted': `color-mix(in srgb, var(--btn-color), ${tint} 50%)`,
    '--btn-subtle': `color-mix(in srgb, var(--btn-color), ${tint} 90%)`,
  }
}
