interface ModalFocusOrigin {
  targets: WeakRef<HTMLElement>[]
  isOpen: () => boolean
}

const focusOrigins = new WeakMap<HTMLElement, ModalFocusOrigin>()
const closed: ModalFocusOrigin = {
  targets: [],
  isOpen: () => false,
}

function originOf(element: HTMLElement) {
  const panel = element.closest<HTMLElement>('[aria-modal="true"]')
  return panel && focusOrigins.get(panel)
}

function available(target: WeakRef<HTMLElement>) {
  const element = target.deref()
  return element?.isConnected && (originOf(element)?.isOpen() ?? true)
}

// 打开时保存当时的焦点路径。退场时不再沿复用的面板递归查找，以免交叉重开形成环。
export function captureModalFocus(element: Element | null) {
  if (!(element instanceof HTMLElement))
    return []
  const origin = originOf(element)
  const targets = origin?.targets.filter(available) ?? []
  if (!origin || origin.isOpen())
    targets.unshift(new WeakRef(element))
  return targets
}

export function rememberModalFocus(panel: HTMLElement, targets: WeakRef<HTMLElement>[], isOpen: () => boolean) {
  focusOrigins.set(panel, { targets, isOpen })
}

export function releaseModalFocus(panel: HTMLElement | null, targets: WeakRef<HTMLElement>[]) {
  // 保留关闭标记，让其他面板跳过这个来源，同时释放本次打开的回调和路径。
  if (panel)
    focusOrigins.set(panel, closed)
  return targets.find(available)?.deref()
}
