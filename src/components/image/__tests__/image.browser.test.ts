import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import dark from '../../../../docs/images/banner-dark.webp'
import light from '../../../../docs/images/banner-light.webp'
import { applyTheme, createTheme } from '../../../theme'
import Image from '../Image.vue'
import '../../../styles/index.css'

it('缩略图通过键盘打开预览，切换后按 Esc 退出并恢复焦点和滚动', async () => {
  applyTheme(document.documentElement, createTheme())
  await page.viewport(375, 640)
  const overflow = document.body.style.overflow
  const picture = mount(Image, {
    attachTo: document.body,
    props: {
      src: light,
      alt: '浅色横幅',
      previewSrcList: [light, dark],
      previewTeleported: true,
      showProgress: true,
    },
    attrs: { class: 'w-48' },
    global: {
      stubs: { transition: false },
    },
  })
  const trigger = page.getByRole('button', { name: 'Preview image · 浅色横幅' })
  await expect.element(trigger).toBeEnabled()
  await expect.element(trigger).toBeVisible()
  trigger.element().focus()
  await userEvent.keyboard('{Enter}')
  const dialog = page.getByRole('dialog')
  await expect.element(dialog).toBeVisible()
  const close = dialog.getByRole('button', { name: 'Close', exact: true })
  await expect.element(close).toHaveFocus()
  expect(document.body.style.overflow).toBe('hidden')
  const zoomIn = dialog.getByRole('button', { name: 'Zoom in' })
  await expect.element(zoomIn).toBeEnabled()
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.element(dialog.getByRole('button', { name: 'Rotate clockwise' })).toHaveFocus()
  await userEvent.keyboard('{Tab}{ArrowUp}')
  await expect.element(close).toHaveFocus()
  await expect.element(dialog.getByText('120%', { exact: true })).toBeVisible()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(dialog.getByText('2 / 2', { exact: true })).toBeVisible()
  await expect.element(dialog.getByText('100%', { exact: true })).toBeVisible()
  await expect.element(zoomIn).toBeEnabled()
  expect(picture.emitted('switch')).toEqual([
    [1],
  ])
  await userEvent.keyboard('{Escape}')
  await expect.element(dialog).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(picture.emitted('close')).toHaveLength(1)
  expect(document.body.style.overflow).toBe(overflow)
  await page.getByAltText('浅色横幅').click()
  await expect.element(dialog).toBeVisible()
  await close.click()
  await expect.element(trigger).toHaveFocus()
  expect(picture.emitted('show')).toHaveLength(2)
})

it('滚动容器内仅在进入视区后加载图片', async () => {
  const root = mount({
    render: () => h('div', {
      id: 'image-list',
      style: { height: '80px', overflow: 'auto' },
    }, [
      h('div', {
        style: { height: '240px' },
      }),
      h(Image, {
        src: light,
        lazy: true,
        scrollContainer: '#image-list',
        style: { width: '80px', height: '40px' },
      }),
    ]),
  }, { attachTo: document.body })
  expect(root.find('img').exists()).toBe(false)
  root.element.scrollTop = 240
  await expect.poll(() => root.find('img').exists()).toBe(true)
  await expect.poll(() => root.get('img').element.naturalWidth).toBeGreaterThan(0)
})
