import type { ChoiceOption, ChoiceValue } from '../../shared/composables/useChoiceGroup'
import type RadioGroup from './components/RadioGroup.vue'
import type Radio from './Radio.vue'

export type RadioValue = ChoiceValue
export type RadioOption = ChoiceOption
export type RadioProps = InstanceType<typeof Radio>['$props']
export type RadioEmits = InstanceType<typeof Radio>['$emit']
export type RadioSlots = InstanceType<typeof Radio>['$slots']
export type RadioInstance = InstanceType<typeof Radio>

export type RadioGroupProps = InstanceType<typeof RadioGroup>['$props']
export type RadioGroupEmits = InstanceType<typeof RadioGroup>['$emit']
export type RadioGroupSlots = InstanceType<typeof RadioGroup>['$slots']
export type RadioGroupInstance = InstanceType<typeof RadioGroup>
