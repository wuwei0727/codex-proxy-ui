export type ComponentSize = 'small' | 'default' | 'large'
export type ComponentClass = string | Record<string, unknown> | unknown[] | boolean
export type TextType = 'default' | 'primary' | 'success' | 'info' | 'warning' | 'danger'

export interface ModalEmits {
  open: []
  opened: []
  close: []
  closed: []
}
