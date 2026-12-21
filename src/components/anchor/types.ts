import type Anchor from './Anchor.vue'
import type AnchorLink from './components/AnchorLink.vue'

export interface AnchorProps {
  container?: string | HTMLElement | Window | null
  offset?: number
  bound?: number
  duration?: number
  marker?: boolean
  type?: 'default' | 'underline'
  direction?: 'vertical' | 'horizontal'
  selectScrollTop?: boolean
}

export interface AnchorLinkProps {
  title?: string
  href?: string
}

export type AnchorEmits = InstanceType<typeof Anchor>['$emit']
export type AnchorSlots = InstanceType<typeof Anchor>['$slots']
export type AnchorInstance = InstanceType<typeof Anchor>
export type AnchorLinkSlots = InstanceType<typeof AnchorLink>['$slots']
export type AnchorLinkInstance = InstanceType<typeof AnchorLink>
