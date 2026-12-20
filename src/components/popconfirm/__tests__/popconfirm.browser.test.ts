import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import Button from '../../button/Button.vue'
import Popconfirm from '../Popconfirm.vue'
import '../../../styles/index.css'

it('键盘打开确认面板，Tab 到取消按钮后关闭并恢复触发器焦点', async () => {
  const host = mount(Popconfirm, {
    attachTo: document.body,
    props: { title: 'Remove item?' },
    slots: {
      reference: () => h(Button, {}, () => 'Remove'),
    },
  })
  const trigger = page.getByRole('button', { name: 'Remove' })
  const dialog = page.getByRole('dialog', { name: 'Remove item?' })
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(dialog).toBeVisible()
  await userEvent.tab()
  await expect.element(page.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(dialog).not.toBeInTheDocument()
  await expect.element(trigger).toHaveFocus()
  expect(host.emitted('cancel')).toHaveLength(1)
  expect(host.emitted('confirm')).toBeUndefined()
})
