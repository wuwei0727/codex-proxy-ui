import type { Component } from 'vue'
import type TimelineItem from './components/TimelineItem.vue'
import type Timeline from './Timeline.vue'

export interface TimelineProps {
  mode?: 'start' | 'end' | 'alternate' | 'alternate-reverse'
  reverse?: boolean
}

export interface TimelineItemProps {
  timestamp?: string
  hideTimestamp?: boolean
  center?: boolean
  placement?: 'top' | 'bottom'
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | ''
  color?: string
  size?: 'normal' | 'large'
  icon?: string | Component
  hollow?: boolean
}

export type TimelineSlots = InstanceType<typeof Timeline>['$slots']
export type TimelineInstance = InstanceType<typeof Timeline>
export type TimelineItemSlots = InstanceType<typeof TimelineItem>['$slots']
export type TimelineItemInstance = InstanceType<typeof TimelineItem>
