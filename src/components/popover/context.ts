import type { StyleValue } from 'vue'
import type { ComponentClass } from '../../shared/types'
import type { PopoverArrowSurfaceClass, PopoverPlacement, PopoverReference } from './types'

export interface PopoverPanelOptions {
  placement?: PopoverPlacement
  fallbackPlacements?: PopoverPlacement[]
  popperClass?: ComponentClass
  popperStyle?: StyleValue
  offset?: number
  showArrow?: boolean
  role?: 'tooltip' | 'dialog'
  animatePosition?: boolean
  transition?: string
  teleported?: boolean
  persistent?: boolean
  enterable?: boolean
  appendTo?: string | HTMLElement
  /** 箭头贴合不同内容边缘时使用的表面类；字符串表示所有边缘共用。 */
  arrowSurfaceClass?: PopoverArrowSurfaceClass
}

export interface PopoverOwner {
  options: PopoverPanelOptions & Required<Pick<PopoverPanelOptions, 'placement' | 'offset' | 'showArrow' | 'appendTo'>>
  id: string
  open: boolean
  reference: PopoverReference | null
  zIndex: number
  ariaLabel?: string
  hoverEnter: (event: Event) => void
  hoverLeave: (event: Event) => void
  beforeEnter: () => void
  opened: () => void
  closed: () => void
}

export interface PopoverPanelState {
  owner?: PopoverOwner
  element: HTMLElement | null
  updatePosition?: () => void
  connect: (element: HTMLElement, updatePosition: () => void) => void
}
