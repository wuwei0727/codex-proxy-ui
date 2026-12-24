import type { Component } from 'vue'
import type { ComponentClass } from '../../shared/types'
import type Drawer from './Drawer.vue'

export type DrawerDirection = 'ltr' | 'rtl' | 'ttb' | 'btt'

export interface DrawerProps {
  title?: string
  direction?: DrawerDirection
  size?: string | number
  withHeader?: boolean
  headerAriaLevel?: string
  showClose?: boolean
  closeIcon?: string | Component
  modal?: boolean
  modalPenetrable?: boolean
  lockScroll?: boolean
  closeOnClickModal?: boolean
  closeOnPressEscape?: boolean
  beforeClose?: (done: (cancel?: boolean) => void) => void
  destroyOnClose?: boolean
  appendToBody?: boolean
  appendTo?: string | HTMLElement
  zIndex?: number
  modalClass?: ComponentClass
  headerClass?: ComponentClass
  bodyClass?: ComponentClass
  footerClass?: ComponentClass
}

export interface DrawerSlots {
  header?: (props: { close: () => void, titleId: string, titleClass: string }) => unknown
  default?: () => unknown
  footer?: () => unknown
}

export type DrawerEmits = InstanceType<typeof Drawer>['$emit']
export type DrawerInstance = InstanceType<typeof Drawer>
