import type { Component } from 'vue'
import type { ButtonType } from '../button/types'
import type { TooltipOptions } from '../tooltip/types'
import type Popconfirm from './Popconfirm.vue'

export interface PopconfirmProps extends Omit<TooltipOptions, 'content' | 'popperClass' | 'popperStyle' | 'role'> {
  title?: string
  confirmButtonText?: string
  cancelButtonText?: string
  confirmButtonType?: ButtonType
  cancelButtonType?: ButtonType
  icon?: string | Component
  iconColor?: string
  hideIcon?: boolean
  width?: string | number
}

export type PopconfirmEmits = InstanceType<typeof Popconfirm>['$emit']
export type PopconfirmSlots = InstanceType<typeof Popconfirm>['$slots']
export type PopconfirmInstance = InstanceType<typeof Popconfirm>
