import type { CSSProperties, VNode } from 'vue'
import type { ComponentSize } from '../../shared/types'
import type Space from './Space.vue'

export interface SpaceProps {
  direction?: 'horizontal' | 'vertical'
  alignment?: CSSProperties['alignItems']
  size?: ComponentSize | '' | number | [number, number]
  wrap?: boolean
  fill?: boolean
  fillRatio?: number
  prefixCls?: string
  spacer?: string | number | VNode
}

export type SpaceSlots = InstanceType<typeof Space>['$slots']
export type SpaceInstance = InstanceType<typeof Space>
