import type { Component, CSSProperties, VNode } from 'vue'
import type { ButtonProps } from '../button/types'
import type { PopoverPlacement } from '../popover/types'
import type TourStep from './components/TourStep.vue'
import type Tour from './Tour.vue'

export type TourMask = boolean | { color?: string, style?: CSSProperties }

export interface TourGap {
  offset?: number | [number, number]
  radius?: number
}

export interface TourBtnProps extends ButtonProps {
  children?: VNode | string
  onClick?: () => void
  [key: string]: unknown
}

interface TourOptions {
  showArrow?: boolean
  placement?: PopoverPlacement
  contentStyle?: CSSProperties
  mask?: TourMask
  type?: 'default' | 'primary'
  scrollIntoViewOptions?: boolean | ScrollIntoViewOptions
  showClose?: boolean
  closeIcon?: string | Component
}

export interface TourProps extends TourOptions {
  modelValue?: boolean
  current?: number
  appendTo?: string | HTMLElement
  gap?: TourGap
  zIndex?: number
  closeOnPressEscape?: boolean
  targetAreaClickable?: boolean
}

export interface TourStepProps extends TourOptions {
  target?: HTMLElement | string | (() => HTMLElement | null) | null
  title?: string
  description?: string
  nextButtonProps?: TourBtnProps
  prevButtonProps?: TourBtnProps
}

export type TourEmits = InstanceType<typeof Tour>['$emit']
export type TourSlots = InstanceType<typeof Tour>['$slots']
export type TourInstance = InstanceType<typeof Tour>
export type TourStepEmits = InstanceType<typeof TourStep>['$emit']
export type TourStepSlots = InstanceType<typeof TourStep>['$slots']
export type TourStepInstance = InstanceType<typeof TourStep>
