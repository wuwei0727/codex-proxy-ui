import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import ThemePreviewCanvas from '../components/ThemePreviewCanvas.vue'
import '../../../styles/index.css'

it('routes pointer input to the canvas and keeps focus out of the preview', async () => {
  applyTheme(document.documentElement, createTheme())
  const wrapper = mount(ThemePreviewCanvas, {
    attachTo: document.body,
    attrs: { class: 'grid' },
    props: { theme: 'light', boardWidth: 600, boardHeight: 400, stylesRevision: 0, style: {} },
    slots: { default: () => h('button', { class: 'pointer-events-auto' }, 'Preview action') },
  })
  wrapper.element.style.height = '400px'
  const viewport = wrapper.get('[role="application"]').element
  const stage = wrapper.get('[data-theme-preview-stage]').element
  const host = wrapper.get('[data-theme-preview-shadow-host]').element
  await expect.poll(() => stage.getBoundingClientRect().height).toBeLessThan(400)

  const button = host.shadowRoot!.querySelector('button')!
  const rect = button.getBoundingClientRect()
  expect(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)).toBe(viewport)
  button.focus()
  expect(host.shadowRoot!.activeElement).toBeNull()

  const before = Number(stage.getAttribute('data-scale'))
  await page.getByRole('button', { name: 'Zoom in' }).click()
  expect(Number(stage.getAttribute('data-scale'))).toBeGreaterThan(before)
})
