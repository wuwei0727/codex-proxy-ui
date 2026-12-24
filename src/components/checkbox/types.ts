import type { ChoiceOption, ChoiceValue } from '../../shared/composables/useChoiceGroup'
import type Checkbox from './Checkbox.vue'
import type CheckboxGroup from './components/CheckboxGroup.vue'

export type CheckboxValue = ChoiceValue | object
export type CheckboxOption = ChoiceOption<CheckboxValue>
export type CheckboxProps = InstanceType<typeof Checkbox>['$props']
export type CheckboxEmits = InstanceType<typeof Checkbox>['$emit']
export type CheckboxSlots = InstanceType<typeof Checkbox>['$slots']
export type CheckboxInstance = InstanceType<typeof Checkbox>

export type CheckboxGroupProps = InstanceType<typeof CheckboxGroup>['$props']
export type CheckboxGroupEmits = InstanceType<typeof CheckboxGroup>['$emit']
export type CheckboxGroupSlots = InstanceType<typeof CheckboxGroup>['$slots']
export type CheckboxGroupInstance = InstanceType<typeof CheckboxGroup>
