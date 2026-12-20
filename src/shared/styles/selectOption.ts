import type { ComponentSize } from '../types'

const sizes: Record<ComponentSize, string> = {
  small: 'min-h-8 px-2.5 text-xs',
  default: 'min-h-8.5 px-3 text-z',
  large: 'min-h-10 px-3.5 text-z-lg',
}

export function getSelectOptionClasses(size: ComponentSize, disabled: boolean, selected: boolean, active: boolean) {
  return [
    'flex w-full shrink-0 touch-manipulation items-center gap-2 rounded-z-sm border-0 py-1 text-left font-emphasis leading-snug outline-none transition-colors duration-z-fast ease-z-standard',
    sizes[size],
    disabled
      ? 'cursor-not-allowed bg-transparent text-z-text-disabled'
      : selected
        ? 'cursor-pointer bg-z-control-item-bg-active text-z-primary-text'
        : active
          ? 'cursor-pointer bg-z-bg-text-hover text-z-text'
          : 'cursor-pointer bg-transparent text-z-text hover:bg-z-bg-text-hover',
  ]
}
