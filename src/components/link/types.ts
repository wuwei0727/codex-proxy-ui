import type { TextType } from '../../shared/types'
import type Link from './Link.vue'

export interface LinkConfigContext {
  type?: TextType
  underline?: 'always' | 'hover' | 'never' | boolean
}

export type LinkProps = InstanceType<typeof Link>['$props']
export type LinkEmits = InstanceType<typeof Link>['$emit']
export type LinkSlots = InstanceType<typeof Link>['$slots']
export type LinkInstance = InstanceType<typeof Link>
