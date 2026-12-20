import type { ComponentSize } from '../../../shared/types'

export const buttonSizes = {
  small: {
    font: 'text-xs',
    gap: 'gap-1.5',
    normal: 'h-z-control-sm px-3',
    square: 'size-z-control-sm',
    icon: 14,
  },
  default: {
    font: 'text-z',
    gap: 'gap-2',
    normal: 'h-z-control px-4',
    square: 'size-z-control',
    icon: 15,
  },
  large: {
    font: 'text-z-lg',
    gap: 'gap-2.5',
    normal: 'h-z-control-lg px-5',
    square: 'size-z-control-lg',
    icon: 17,
  },
} satisfies Record<ComponentSize, object>
