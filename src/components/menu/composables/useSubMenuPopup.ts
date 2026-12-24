import type { ComputedRef, TemplateRef } from 'vue'
import type { MenuContext } from '../context'
import type { SubMenuProps } from '../types'
import { onScopeDispose, watch } from 'vue'

export function useSubMenuPopup(
  menu: MenuContext,
  props: SubMenuProps,
  trigger: TemplateRef<HTMLButtonElement>,
  panel: TemplateRef<HTMLElement>,
  expanded: ComputedRef<boolean>,
) {
  let timer: ReturnType<typeof setTimeout> | undefined
  function cancel() {
    clearTimeout(timer)
  }
  function hover() {
    return menu.floating.value && (menu.collapsed.value || menu.props.menuTrigger === 'hover')
      && window.matchMedia('(hover: hover)').matches
  }
  function enter() {
    cancel()
    if (hover() && !expanded.value)
      timer = setTimeout(() => menu.open(props.index), props.showTimeout ?? menu.props.showTimeout)
  }
  function leave() {
    cancel()
    if (hover() && expanded.value) {
      timer = setTimeout(() => {
        if (!panel.value?.contains(document.activeElement))
          menu.close(props.index)
      }, props.hideTimeout ?? menu.props.hideTimeout)
    }
  }

  // 原生浮层保留原来的 DOM 层级，嵌套菜单可越过滚动容器，收起时也不必重建图标。
  watch([panel, expanded, menu.floating], ([element, visible, floating]) => {
    cancel()
    if (!element?.isConnected || !trigger.value)
      return
    if (!floating) {
      element.removeAttribute('popover')
      delete element.dataset.zPlacement
      return
    }
    // 收起侧栏时让列表留在原处。只有用户打开子菜单时才将它移到顶层。
    if (visible && !element.matches(':popover-open')) {
      element.popover = 'auto'
      element.showPopover()
      const anchor = trigger.value.getBoundingClientRect()
      const rect = element.getBoundingClientRect()
      if (rect.bottom <= anchor.top) {
        element.dataset.zPlacement = 'top'
      }
      else if (rect.top >= anchor.bottom) {
        element.dataset.zPlacement = 'bottom'
      }
      else {
        element.dataset.zPlacement = rect.left >= anchor.right
          ? 'right'
          : 'left'
      }
    }
    else if (!visible && element.matches(':popover-open')) {
      element.hidePopover()
    }
  }, { flush: 'post' })

  function dismiss(event: ToggleEvent) {
    if (event.newState === 'closed' && menu.floating.value && expanded.value)
      menu.close(props.index)
  }
  onScopeDispose(cancel)
  return { enter, leave, cancel, dismiss }
}
