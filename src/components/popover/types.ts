import type Popover from './Popover.vue'

export type PopoverSide = 'top' | 'right' | 'bottom' | 'left'
export type PopoverPlacement = PopoverSide | `${PopoverSide}-${'start' | 'end'}`
type TriggerEvent = 'click' | 'hover' | 'focus' | 'contextmenu'
export type PopoverTrigger = TriggerEvent | 'hover-click' | readonly TriggerEvent[]
export type PopoverReference = HTMLElement | { getBoundingClientRect: () => DOMRect }
export type PopoverArrowSurfaceClass = string | Partial<Record<PopoverSide, string>>

export type PopoverProps = InstanceType<typeof Popover>['$props']
export type PopoverEmits = InstanceType<typeof Popover>['$emit']
export type PopoverSlots = InstanceType<typeof Popover>['$slots']
export type PopoverInstance = InstanceType<typeof Popover>
