import type ImageViewer from './ImageViewer.vue'

export type ImageViewerCrossorigin = 'anonymous' | 'use-credentials' | ''
export type ImageViewerAction = 'zoomIn' | 'zoomOut' | 'clockwise' | 'anticlockwise'
export interface ImageViewerActionOptions {
  zoomRate?: number
  rotateDeg?: number
  enableTransition?: boolean
}

export interface ImagePreviewOptions {
  zIndex?: number
  initialIndex?: number
  infinite?: boolean
  hideOnClickModal?: boolean
  closeOnPressEscape?: boolean
  zoomRate?: number
  scale?: number
  minScale?: number
  maxScale?: number
  showProgress?: boolean
  crossorigin?: ImageViewerCrossorigin
}

export interface ImageViewerProps extends ImagePreviewOptions {
  urlList?: string[]
  teleported?: boolean
}

export interface ImageViewerSlots {
  'default'?: () => unknown
  'progress'?: (state: { activeIndex: number, total: number }) => unknown
  'viewer-error'?: (state: { activeIndex: number, src: string }) => unknown
  'viewer-placeholder'?: (state: { activeIndex: number, src: string }) => unknown
  'toolbar'?: (state: {
    activeIndex: number
    actions: (action: ImageViewerAction, options?: ImageViewerActionOptions) => void
    prev: () => void
    next: () => void
    reset: () => void
    setActiveItem: (index: number) => void
  }) => unknown
}

export type ImageViewerInstance = InstanceType<typeof ImageViewer>
export type ImageViewerEmits = ImageViewerInstance['$emit']
