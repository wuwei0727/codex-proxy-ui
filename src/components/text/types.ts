import type Text from './Text.vue'

export type TextProps = InstanceType<typeof Text>['$props']
export type TextEmits = InstanceType<typeof Text>['$emit']
export type TextSlots = InstanceType<typeof Text>['$slots']
export type TextInstance = InstanceType<typeof Text>
export type { TextType } from '../../shared/types'
