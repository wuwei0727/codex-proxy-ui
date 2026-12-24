import type { CSSProperties } from 'vue'
import type Divider from './Divider.vue'

export interface DividerProps {
  direction?: 'horizontal' | 'vertical'
  contentPosition?: 'left' | 'center' | 'right'
  borderStyle?: CSSProperties['borderTopStyle']
}

export type DividerSlots = InstanceType<typeof Divider>['$slots']
export type DividerInstance = InstanceType<typeof Divider>
