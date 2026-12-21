const focusableSelector = 'a[href],button,input,select,textarea,[tabindex]'

export function focusableElements(root: ParentNode): HTMLElement[] {
  const elements: HTMLElement[] = []
  for (const element of root.children) {
    if (element instanceof HTMLElement && (element.hidden || element.inert))
      continue
    if (element instanceof HTMLElement && element.matches(focusableSelector)
      && element.tabIndex >= 0 && !element.matches(':disabled')
      && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden') {
      elements.push(element)
    }
    elements.push(...focusableElements(element.shadowRoot ?? element))
  }
  return elements
}
