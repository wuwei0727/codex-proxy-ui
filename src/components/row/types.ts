import type Row from './Row.vue'

export const RowJustify = [
  'start',
  'center',
  'end',
  'space-around',
  'space-between',
  'space-evenly',
] as const
export const RowAlign = ['top', 'middle', 'bottom'] as const
export interface RowProps {
  tag?: string
  gutter?: number
  justify?: typeof RowJustify[number]
  align?: typeof RowAlign[number]
}
export type RowInstance = InstanceType<typeof Row>
export type RowSlots = RowInstance['$slots']
