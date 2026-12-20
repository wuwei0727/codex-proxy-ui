import type Card from './Card.vue'

export interface CardConfigContext {
  shadow?: 'always' | 'hover' | 'never'
}

export type CardProps = InstanceType<typeof Card>['$props']
export type CardEmits = InstanceType<typeof Card>['$emit']
export type CardSlots = InstanceType<typeof Card>['$slots']
export type CardInstance = InstanceType<typeof Card>
