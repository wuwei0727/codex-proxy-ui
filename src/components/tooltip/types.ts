import type { CSSProperties } from 'vue'
import type { PopoverPlacement, PopoverReference, PopoverTrigger } from '../popover/types'
import type Tooltip from './Tooltip.vue'

// 仅传 visible 时显隐由父组件单向控制，v-model:visible 仍可响应触发事件。
interface TooltipVisibility {
  'visible'?: boolean | null
  'onUpdate:visible'?: (value: boolean) => void
}

export interface TooltipOptions extends TooltipVisibility {
  content?: string
  placement?: PopoverPlacement
  trigger?: PopoverTrigger
  virtualTriggering?: boolean
  virtualRef?: PopoverReference | null
  disabled?: boolean
  offset?: number
  showArrow?: boolean
  showAfter?: number
  hideAfter?: number
  autoClose?: number
  enterable?: boolean
  teleported?: boolean
  appendTo?: string | HTMLElement
  zIndex?: number
  effect?: 'dark' | 'light'
  transition?: string
  popperClass?: string
  popperStyle?: string | CSSProperties
  persistent?: boolean
  role?: 'tooltip' | 'dialog'
  ariaLabel?: string
}

export type TooltipProps = InstanceType<typeof Tooltip>['$props']
export type TooltipEmits = InstanceType<typeof Tooltip>['$emit']
export type TooltipSlots = InstanceType<typeof Tooltip>['$slots']
export type TooltipInstance = InstanceType<typeof Tooltip>
