import type { EmitFn, InjectionKey, Ref } from 'vue'
import type { ModalEmits } from '../types'
import { inject, nextTick, onBeforeUnmount, onMounted, provide, shallowRef, watch } from 'vue'
import { lockBodyScroll, unlockBodyScroll } from '../utils/bodyScrollLock'
import { useModalFocus } from './useModalFocus'
import { useZIndex } from './useZIndex'

const modalVisibleKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol('modalVisible')

// 弹窗保留插槽时，传送到外部的下拉层也要随所属弹窗一起退场。
export function onModalClose(close: () => void) {
  const visible = inject(modalVisibleKey, null)
  if (visible) {
    watch(visible, (value) => {
      if (!value)
        close()
    }, { flush: 'sync' })
  }
}

interface ModalOptions {
  requestClose: (done: (cancel?: boolean) => void) => void | Promise<void>
  onClose?: () => void
  onClosed?: () => void
}

export function useModal(
  panel: Readonly<Ref<HTMLElement | null>>,
  open: Ref<boolean>,
  props: { closeOnPressEscape: boolean, destroyOnClose?: boolean, lockScroll?: boolean, zIndex?: number },
  emit: EmitFn<ModalEmits>,
  options: ModalOptions,
) {
  const visible = shallowRef(false)
  provide(modalVisibleKey, visible)
  const rendered = shallowRef(false)
  const closing = shallowRef(false)
  const active = shallowRef(false)
  const zIndex = useZIndex(() => visible.value, () => props.zIndex)
  let entered = false
  let closeRequest = 0
  const { rememberFocus, focusInitial, handleKeydown, restoreFocus } = useModalFocus(panel, {
    isOpen: () => visible.value,
    onEscape: () => {
      if (!props.closeOnPressEscape)
        return false
      void close()
    },
  })

  // 退出动画结束前保留滚动锁，重新打开时也不重复获取。
  watch(() => active.value && props.lockScroll !== false, (locked, _, onCleanup) => {
    if (!locked)
      return
    lockBodyScroll()
    onCleanup(unlockBodyScroll)
  }, { flush: 'sync' })

  async function close() {
    if (closing.value || !visible.value)
      return
    const request = ++closeRequest
    closing.value = true
    // 抽屉的确认回调可能在请求函数返回后才执行，取消或确认只接受一次。
    function done(cancel?: boolean) {
      if (request !== closeRequest || !closing.value)
        return
      closing.value = false
      if (!cancel)
        setVisible(false)
    }
    try {
      await options.requestClose(done)
    }
    catch (error) {
      done(true)
      throw error
    }
  }

  function finishLeave() {
    if (visible.value || !active.value)
      return
    entered = false
    options.onClosed?.()
    active.value = false
    restoreFocus()
    emit('closed')
    if (open.value)
      open.value = false
    if (props.destroyOnClose)
      rendered.value = false
  }

  function setVisible(value: boolean) {
    if (value === visible.value)
      return
    visible.value = value
    if (value) {
      if (!active.value)
        rememberFocus()
      rendered.value = true
      active.value = true
      emit('open')
      void nextTick(focusInitial)
    }
    else {
      options.onClose?.()
      emit('close')
      // 同一轮渲染内打开又关闭时，Vue 不会启动过渡或派发 after-leave。
      if (!entered)
        finishLeave()
    }
  }

  // 初始模型也在挂载后生效，让按需创建的弹窗走相同的入场过渡。
  onMounted(() => {
    watch(open, (value) => {
      closeRequest++
      closing.value = false
      setVisible(value)
    }, { immediate: true })
  })

  onBeforeUnmount(() => {
    closeRequest++
  })

  const transition = {
    onBeforeEnter() {
      entered = true
    },
    onAfterEnter() {
      if (visible.value)
        emit('opened')
    },
    onAfterLeave: finishLeave,
  }

  return {
    visible,
    rendered,
    closing,
    close,
    handleKeydown,
    transition,
    zIndex,
  }
}
