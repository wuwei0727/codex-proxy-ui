const focusableSelector = 'a[href],button,input,select,textarea,[tabindex]'

export function focusableElements(root: ParentNode, limit = Infinity): HTMLElement[] {
  const elements: HTMLElement[] = []

  function visit(parent: ParentNode) {
    for (const element of parent.children) {
      if (elements.length >= limit)
        return
      if (element instanceof HTMLElement && (element.hidden || element.inert))
        continue
      if (element instanceof HTMLElement && element.matches(focusableSelector)
        && element.tabIndex >= 0 && !element.matches(':disabled')
        && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden') {
        elements.push(element)
      }
      const children = element.shadowRoot ?? element
      if (children.childElementCount)
        visit(children)
    }
  }

  visit(root)
  return elements
}
