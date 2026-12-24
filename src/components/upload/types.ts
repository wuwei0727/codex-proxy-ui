import type Upload from './Upload.vue'
import type { UploadAjaxError } from './utils/request'

export type UploadStatus = 'ready' | 'uploading' | 'success' | 'fail'
export type UploadListType = 'text' | 'picture' | 'picture-card'
export interface UploadRawFile extends File {
  uid: number
  isDirectory?: boolean
}

export interface UploadFile {
  uid: number
  name: string
  raw?: UploadRawFile
  size?: number
  url?: string
  status: UploadStatus
  percentage?: number
  response?: unknown
}

export type UploadFiles = UploadFile[]
export type UploadUserFile = Omit<UploadFile, 'uid' | 'status'> & Partial<Pick<UploadFile, 'uid' | 'status'>>

export interface UploadProgressEvent extends ProgressEvent {
  percent: number
}

export type UploadData = Record<string, any>
export type UploadHeaders = Headers | Record<string, string | number | null | undefined>

export interface UploadRequestOptions {
  action: string
  method: string
  file: UploadRawFile
  filename: string
  headers: UploadHeaders
  data: Record<string, string | Blob | [string | Blob, string] | string[]>
  withCredentials: boolean
  onProgress: (event: UploadProgressEvent) => void
  onSuccess: (response: any) => void
  onError: (error: UploadAjaxError) => void
}

export type UploadRequestHandler = (options: UploadRequestOptions) => Promise<unknown> | XMLHttpRequest

type Awaitable<T> = T | Promise<T>

export interface UploadHooks {
  beforeUpload: (file: UploadRawFile) => Awaitable<boolean | void | null | File | Blob>
  beforeRemove: (file: UploadFile, files: UploadFiles) => Awaitable<boolean>
  onChange: (file: UploadFile, files: UploadFiles) => void
  onPreview: (file: UploadFile) => void
  onRemove: (file: UploadFile, files: UploadFiles) => void
  onExceed: (files: File[], current: UploadUserFile[]) => void
  onProgress: (event: UploadProgressEvent, file: UploadFile, files: UploadFiles) => void
  onSuccess: (response: any, file: UploadFile, files: UploadFiles) => void
  onError: (error: Error, file: UploadFile, files: UploadFiles) => void
}

export interface UploadProps extends Partial<UploadHooks> {
  fileList?: UploadUserFile[]
  accept?: string
  multiple?: boolean
  limit?: number
  drag?: boolean
  directory?: boolean
  disabled?: boolean
  showFileList?: boolean
  autoUpload?: boolean
  listType?: UploadListType
  crossorigin?: 'anonymous' | 'use-credentials' | ''
  httpRequest?: UploadRequestHandler
  action?: string
  method?: string
  name?: string
  headers?: Headers | Record<string, any>
  data?: Awaitable<UploadData> | ((file: UploadRawFile) => Awaitable<UploadData>)
  withCredentials?: boolean
}

export type UploadInstance = InstanceType<typeof Upload>
export type UploadEmits = UploadInstance['$emit']
export type UploadSlots = UploadInstance['$slots']
