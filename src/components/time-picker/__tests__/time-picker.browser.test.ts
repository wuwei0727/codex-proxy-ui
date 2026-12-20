import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import Dialog from '../../dialog/Dialog.vue'
import TimePicker from '../TimePicker.vue'
import '../../../styles/index.css'

it('弹窗内的时间面板先响应 Escape，确认后焦点返回输入框', async () => {
  applyTheme(document.documentElement, createTheme())
  const dialog = mount(Dialog, {
    attachTo: document.body,
    props: { title: 'Schedule', modelValue: true },
    slots: {
      default: () => h(TimePicker, {
        'aria-label': 'Start',
        'modelValue': '09:00',
        'format': 'HH:mm',
        'valueFormat': 'HH:mm',
        'clearable': false,
        'size': 'small',
        'popperClass': 'schedule-panel',
        'disabledMinutes': () => [1],
      }),
    },
  })
  const input = page.getByRole('combobox', { name: 'Start' })
  await input.click()
  const panel = page.getByRole('dialog', { name: 'Start' })
  await expect.element(panel).toBeVisible()
  expect(input.element().closest('.z-time-picker.z-time-picker--small.is-open')).not.toBeNull()
  expect(panel.element().matches('.schedule-panel.z-time-picker__panel')).toBe(true)
  expect(input.element().clientWidth).toBeGreaterThanOrEqual(input.element().scrollWidth)
  await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}')
  await expect.element(input).toHaveValue('09:02')
  const minutes = panel.getByRole('listbox').last().element()
  expect(minutes.matches('.z-time-picker__column.z-time-column')).toBe(true)
  expect(minutes.querySelector('.z-time-column__option.is-disabled')?.textContent).toBe('01')
  expect(minutes.querySelector('.z-time-column__option.is-selected')?.textContent).toBe('02')
  await userEvent.keyboard('{Escape}')
  await expect.element(input).toHaveFocus()
  await expect.element(input).toHaveValue('09:00')
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
  expect(dialog.emitted('update:modelValue')).toBeUndefined()
  await input.click()
  await panel.getByRole('listbox').first().getByRole('option', { name: '10' }).click()
  await panel.getByRole('button', { name: 'Confirm' }).click()
  await expect.element(input).toHaveFocus()
  await expect.element(input).toHaveValue('10:00')
  await expect.element(input).toHaveAttribute('aria-expanded', 'false')
  await userEvent.keyboard('{Home}{Shift>}{End}{/Shift}11:30{Escape}')
  await expect.element(input).toHaveValue('10:00')
  await expect.element(input).toHaveFocus()
  expect(dialog.emitted('close')).toBeUndefined()
  await userEvent.keyboard('{Escape}')
  expect(dialog.emitted('close')).toHaveLength(1)
})
