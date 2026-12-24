import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, shallowRef } from 'vue'
import light from '../../../../docs/images/banner-light.webp'
import { applyTheme, createTheme } from '../../../theme'
import Dialog from '../../dialog/Dialog.vue'
import ImageViewer from '../ImageViewer.vue'
import '../../../styles/index.css'

it('弹窗内查看图片时只关闭最上层，外层保持滚动锁和焦点', async () => {
  applyTheme(document.documentElement, createTheme())
  const open = shallowRef(false)
  const outer = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Gallery', modelValue: true },
    global: {
      stubs: { transition: false },
    },
    slots: {
      default: () => [
        h('button', {
          onClick: () => { open.value = true },
        }, 'Preview'),
        open.value && h(ImageViewer, {
          urlList: [light],
          teleported: true,
          onClose: () => { open.value = false },
        }),
      ],
    },
  })
  const trigger = page.getByRole('button', { name: 'Preview', exact: true })
  await trigger.click()
  await expect.element(page.getByRole('dialog', { name: 'Preview image' })).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(trigger).toHaveFocus()
  expect(outer.emitted('close')).toBeUndefined()
  expect(document.body.style.overflow).toBe('hidden')
  await userEvent.keyboard('{Escape}')
  expect(outer.emitted('close')).toHaveLength(1)
})

it.each(['关闭按钮', '遮罩', 'Esc'])('%s 关闭时先淡出，动画结束后才通知父级卸载', async (source) => {
  applyTheme(document.documentElement, createTheme())
  const overflow = document.body.style.overflow
  const open = shallowRef(true)
  let closed = 0
  mount({
    render: () => open.value && h(ImageViewer, {
      urlList: [light],
      teleported: true,
      hideOnClickModal: true,
      onClose() {
        closed++
        open.value = false
      },
    }),
  }, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
  const viewer = page.getByRole('dialog').element()
  await expect.poll(() => getComputedStyle(viewer).opacity).toBe('1')
  if (source === 'Esc') {
    await userEvent.keyboard('{Escape}')
  }
  else {
    viewer.querySelector<HTMLButtonElement>(source === '遮罩'
      ? 'button[tabindex="-1"]'
      : 'button[aria-label="Close"]')!.click()
  }
  await expect.poll(() => viewer.getAnimations().some(animation => animation instanceof CSSTransition && animation.transitionProperty === 'opacity')).toBe(true)
  expect(closed).toBe(0)
  expect(document.body.style.overflow).toBe('hidden')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => viewer.isConnected).toBe(false)
  expect(closed).toBe(1)
  expect(document.body.style.overflow).toBe(overflow)
})
