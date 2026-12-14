import type Alert from './Alert.vue'

export type AlertProps = InstanceType<typeof Alert>['$props']
export type AlertEmits = InstanceType<typeof Alert>['$emit']
export type AlertSlots = InstanceType<typeof Alert>['$slots']
export type AlertInstance = InstanceType<typeof Alert>
