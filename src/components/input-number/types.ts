import type InputNumber from './InputNumber.vue'

type InputNumberContext<Value extends number | null> = NonNullable<Parameters<typeof InputNumber<Value>>[1]>

export type InputNumberProps<Value extends number | null = number> = Parameters<typeof InputNumber<Value>>[0]
export type InputNumberEmits<Value extends number | null = number> = InputNumberContext<Value>['emit']
export type InputNumberSlots = InputNumberContext<number>['slots']
export interface InputNumberInstance {
  focus: () => void
  blur: () => void
}
