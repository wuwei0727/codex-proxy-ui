import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import Markdown from '../Markdown.vue'

it('renders headings, links, tables and alerts in the shadow root, then replaces stale content', async () => {
  const view = mount(Markdown, {
    attachTo: document.body,
    props: { source: '# Summary\n\n[Docs](https://example.org)\n\n|Col|\n|---|\n|Value|\n\n> [!NOTE]\n> Notice' },
  })
  const root = view.element.shadowRoot!
  expect(root.querySelector('h1')?.textContent).toBe('Summary')
  expect(root.querySelector('a')?.getAttribute('href')).toBe('https://example.org')
  expect(root.querySelector('td')?.textContent).toBe('Value')
  expect(root.querySelector('.markdown-alert')?.textContent).toContain('Notice')
  await view.setProps({ source: '<p style="color: red" onclick="">Updated</p><iframe></iframe>' })
  expect(root.querySelector('h1')).toBeNull()
  expect(root.querySelector('iframe, [onclick]')).toBeNull()
  await view.setProps({ source: null })
  expect(root.querySelector('.markdown-body')?.textContent).toBe('')
})

it('copies the original fenced code and drops the copy button when the block is removed', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
  try {
    const view = mount(Markdown, {
      attachTo: document.body,
      props: { source: '~~~js\nconst n = 1\n~~~' },
    })
    await page.getByRole('button').click()
    expect(view.classes()).toContain('z-markdown')
    const root: ShadowRoot = view.element.shadowRoot!
    const slot = root.querySelector<HTMLSlotElement>('.z-markdown__body .z-markdown__code-block slot')!
    expect(slot.assignedElements()).toEqual([view.get('.z-markdown__copy').element])
    expect(writeText).toHaveBeenCalledWith('const n = 1')
    await view.setProps({ source: 'Plain text' })
    await expect.element(page.getByRole('button')).not.toBeInTheDocument()
  }
  finally {
    if (original)
      Object.defineProperty(navigator, 'clipboard', original)
    else Reflect.deleteProperty(navigator, 'clipboard')
  }
})

it('reports a failed clipboard write and allows copying again', async () => {
  const writeText = vi.fn().mockRejectedValueOnce(new Error('Clipboard unavailable')).mockResolvedValue(undefined)
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
  try {
    mount(Markdown, {
      attachTo: document.body,
      props: { source: '~~~text\nExample\n~~~' },
    })
    await page.getByRole('button', { name: 'Copy code' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Copy failed')
    await expect.element(page.getByRole('button')).toHaveClass('is-failed')
    await page.getByRole('button', { name: 'Copy failed' }).click()
    await expect.element(page.getByRole('status')).toHaveTextContent('Copied')
    await expect.element(page.getByRole('button')).toHaveClass('is-copied')
    await expect.element(page.getByRole('button')).not.toHaveClass('is-failed')
    expect(writeText).toHaveBeenCalledTimes(2)
    expect(writeText).toHaveBeenLastCalledWith('Example')
  }
  finally {
    if (original)
      Object.defineProperty(navigator, 'clipboard', original)
    else Reflect.deleteProperty(navigator, 'clipboard')
  }
})

it('允许外部页面通过 CSS part 覆盖正文和动态生成的代码块', async () => {
  const view = mount(Markdown, {
    attachTo: document.body,
    props: { source: 'Text' },
  })
  const style = document.createElement('style')
  style.textContent = '.z-markdown::part(body) { padding: 11px } .z-markdown::part(code-block) { margin: 13px }'
  document.head.append(style)
  try {
    const root: ShadowRoot = view.element.shadowRoot!
    expect(getComputedStyle(root.querySelector('.z-markdown__body')!).paddingTop).toBe('11px')
    await view.setProps({ source: '~~~js\nconst n = 1\n~~~' })
    expect(getComputedStyle(root.querySelector('.z-markdown__code-block')!).marginTop).toBe('13px')
  }
  finally {
    style.remove()
  }
})
