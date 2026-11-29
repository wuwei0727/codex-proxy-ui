import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'
import Popover from '../Popover.vue'
import '../../../styles/index.css'

it('keeps the teleported panel open during interaction and dismisses on outside click', async () => {
  mount({ render: () => h('div', [
    h('button', 'Outside'),
    h(Popover, { role: 'dialog' }, {
      reference: () => h('button', 'Details'),
      default: () => h('button', 'Inside'),
    }),
  ]) }, { attachTo: document.body })
  await page.getByRole('button', { name: 'Details' }).click()
  await page.getByRole('button', { name: 'Inside' }).click()
  await expect.element(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Outside' }).click()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

it('opens on hover and closes on leaving the trigger', async () => {
  mount(Popover, {
    attachTo: document.body,
    props: { role: 'tooltip', trigger: 'hover', showAfter: 20, hideAfter: 20 },
    slots: { reference: () => h('button', 'Help'), default: () => 'Instructions' },
  })
  const button = page.getByRole('button', { name: 'Help' })
  await button.hover()
  await expect.element(page.getByRole('tooltip')).toHaveTextContent('Instructions')
  await button.unhover()
  await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
})
