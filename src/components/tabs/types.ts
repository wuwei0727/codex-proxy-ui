import type TabPane from './components/TabPane.vue'
import type Tabs from './Tabs.vue'

export type TabPaneName = string | number
export interface TabPaneProps {
  name?: TabPaneName
  label?: string
  closable?: boolean
  disabled?: boolean
  lazy?: boolean
}

export interface TabsPaneContext {
  props: Readonly<TabPaneProps>
  paneName: TabPaneName
  index: string
}

export interface TabsProps {
  modelValue?: TabPaneName
  defaultValue?: TabPaneName
  type?: '' | 'card' | 'border-card'
  tabPosition?: 'top' | 'bottom' | 'left' | 'right'
  stretch?: boolean
  tabindex?: string | number
  closable?: boolean
  addable?: boolean
  editable?: boolean
  beforeLeave?: (newName: TabPaneName, oldName: TabPaneName) => boolean | void | Promise<boolean | void>
}

export type TabsEmits = InstanceType<typeof Tabs>['$emit']
export type TabsSlots = InstanceType<typeof Tabs>['$slots']
export type TabsInstance = InstanceType<typeof Tabs>
export type TabPaneSlots = InstanceType<typeof TabPane>['$slots']
export type TabPaneInstance = InstanceType<typeof TabPane>
