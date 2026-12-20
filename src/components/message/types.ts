import type { AppContext } from 'vue'
import type { NotificationConfig, NotificationHandle, NotificationOptions, NotificationPosition, NotificationType } from '../notification/types'

export type MessageType = Exclude<NotificationType, ''>
export type MessagePlacement = 'top' | 'bottom' | NotificationPosition
export type MessageConfig = NotificationConfig
export type MessageHandle = NotificationHandle
type ClassValue = string | false | null | undefined | Record<string, unknown> | ClassValue[]

type CommonOptions = Pick<NotificationOptions, 'message' | 'icon' | 'duration' | 'offset' | 'zIndex' | 'appendTo' | 'showClose' | 'dangerouslyUseHTMLString'>

export interface MessageOptions extends CommonOptions {
  type?: MessageType
  placement?: MessagePlacement
  customClass?: ClassValue
  plain?: boolean
  grouping?: boolean
  repeatNum?: number
  onClose?: () => void
}

export type MessageParams = MessageOptions | MessageOptions['message']
type TypedMessage = (options?: Omit<MessageOptions, 'type'> | MessageOptions['message'], context?: AppContext | null) => MessageHandle

export interface MessageService extends Record<MessageType, TypedMessage> {
  (options?: MessageParams, context?: AppContext | null): MessageHandle
  closeAll: (type?: MessageType) => void
  closeAllByPlacement: (placement: MessagePlacement) => void
}

export interface MessageState extends MessageOptions {
  visible: boolean
  placement: MessagePlacement
  type: MessageType
  offset: number
  repeatNum: number
}
