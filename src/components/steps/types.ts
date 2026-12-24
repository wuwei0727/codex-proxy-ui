import type { Component } from 'vue'
import type Step from './components/Step.vue'
import type Steps from './Steps.vue'

export type StepsStatus = 'wait' | 'process' | 'finish' | 'error' | 'success'
export interface StepsProps {
  space?: number | string
  active?: number
  direction?: 'horizontal' | 'vertical'
  alignCenter?: boolean
  simple?: boolean
  finishStatus?: StepsStatus
  processStatus?: StepsStatus
}
export interface StepProps {
  title?: string
  description?: string
  icon?: string | Component
  status?: StepsStatus | ''
}
export type StepsEmits = InstanceType<typeof Steps>['$emit']
export type StepsSlots = InstanceType<typeof Steps>['$slots']
export type StepsInstance = InstanceType<typeof Steps>
export type StepSlots = InstanceType<typeof Step>['$slots']
export type StepInstance = InstanceType<typeof Step>
