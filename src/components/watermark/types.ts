import type Watermark from './Watermark.vue'

export interface WatermarkFontType {
  color?: string
  fontSize?: number | string
  fontStyle?: 'none' | 'normal' | 'italic' | 'oblique'
  fontWeight?: 'normal' | 'bold' | 'lighter' | 'bolder' | number
  fontFamily?: string
  fontGap?: number
  textAlign?: CanvasTextAlign
  textBaseline?: CanvasTextBaseline
}

export interface WatermarkProps {
  width?: number
  height?: number
  rotate?: number
  zIndex?: number
  image?: string
  content?: string | string[]
  font?: WatermarkFontType
  gap?: [number, number]
  offset?: [number, number]
}

export type WatermarkSlots = InstanceType<typeof Watermark>['$slots']
export type WatermarkInstance = InstanceType<typeof Watermark>
