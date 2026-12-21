import type SplitterPanel from './components/SplitterPanel.vue'
import type Splitter from './Splitter.vue'

export interface SplitterProps {
  layout?: 'horizontal' | 'vertical'
  lazy?: boolean
}
export interface SplitterPanelProps {
  size?: string | number
  min?: string | number
  max?: string | number
  resizable?: boolean
  collapsible?: boolean
}
export interface SplitterEmits {
  resizeStart: [index: number, sizes: number[]]
  resize: [index: number, sizes: number[]]
  resizeEnd: [index: number, sizes: number[]]
  collapse: [index: number, type: 'start' | 'end', sizes: number[]]
}
export interface SplitterPanelEmits {
  'update:size': [size: number | string]
}
export interface SplitterPanelSlots {
  'default'?: () => unknown
  'start-collapsible'?: () => unknown
  'end-collapsible'?: () => unknown
}
export type SplitterInstance = InstanceType<typeof Splitter>
export type SplitterSlots = SplitterInstance['$slots']
export type SplitterPanelInstance = InstanceType<typeof SplitterPanel>
