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
    props: {
      theme: 'light',
      boardWidth: 600,
      boardHeight: 400,
      stylesRevision: 0,
      style: {},
    },
    slots: {
      default: () => h('button', { class: 'pointer-events-auto' }, 'Preview action'),
    },
  })
  wrapper.element.style.height = '400px'
  const viewport = wrapper.get('[role="application"]').element
  const stage = wrapper.get('[data-theme-preview-stage]').element
  const host = wrapper.get('[data-theme-preview-shadow-host]').element
  await expect.poll(() => stage.getBoundingClientRect().height).toBeLessThan(400)

  expect(wrapper.element.matches('.z-theme-editor__preview.grid')).toBe(true)
  expect(host.matches('.z-theme-editor__preview-host')).toBe(true)
  const button = host.shadowRoot!.querySelector<HTMLButtonElement>('.z-theme-editor__preview-scope .z-theme-editor__board button')!
  const rect = button.getBoundingClientRect()
  expect(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)).toBe(viewport)
  button.focus()
  expect(host.shadowRoot!.activeElement).toBeNull()

  const canvas = page.getByRole('application')
  const origin = stage.getBoundingClientRect()
  await canvas.dropTo(canvas, {
    sourcePosition: { x: 50, y: 40 },
    targetPosition: { x: 110, y: 70 },
  })
  await expect.poll(() => stage.getBoundingClientRect().x).toBe(origin.x + 60)
  expect(stage.getBoundingClientRect().y).toBe(origin.y + 30)
  expect(getComputedStyle(viewport).cursor).toBe('grab')
  await canvas.dblClick()
  await expect.poll(() => stage.getBoundingClientRect().x).toBe(origin.x)
  expect(stage.getBoundingClientRect().y).toBe(origin.y)

  const before = Number(stage.getAttribute('data-scale'))
  await page.getByRole('button', { name: 'Zoom in' }).click()
  expect(Number(stage.getAttribute('data-scale'))).toBeGreaterThan(before)
})
