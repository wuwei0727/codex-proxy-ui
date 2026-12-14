import type Avatar from './Avatar.vue'

export type AvatarProps = InstanceType<typeof Avatar>['$props']
export type AvatarEmits = InstanceType<typeof Avatar>['$emit']
export type AvatarSlots = InstanceType<typeof Avatar>['$slots']
export type AvatarInstance = InstanceType<typeof Avatar>
