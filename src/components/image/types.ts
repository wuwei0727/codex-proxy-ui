import type { ImagePreviewOptions, ImageViewerCrossorigin } from '../image-viewer/types'
import type Image from './Image.vue'

export type ImageFitType = '' | 'contain' | 'cover' | 'fill' | 'none' | 'scale-down'
export type ImageCrossorigin = ImageViewerCrossorigin

export interface ImageProps extends ImagePreviewOptions {
  src?: string
  alt?: string
  fit?: ImageFitType
  loading?: 'eager' | 'lazy'
  lazy?: boolean
  scrollContainer?: string | HTMLElement
  previewSrcList?: string[]
  previewTeleported?: boolean
}

export type ImageInstance = InstanceType<typeof Image>
export type ImageEmits = ImageInstance['$emit']
export type ImageSlots = ImageInstance['$slots']
