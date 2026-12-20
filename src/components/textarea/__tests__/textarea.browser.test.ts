import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { applyTheme, createTheme } from '../../../theme'
import Textarea from '../Textarea.vue'
import '../../../styles/index.css'

it('grows with content, caps at maxRows and shrinks back to minRows', async () => {
  applyTheme(document.documentElement, createTheme())
  const field = mount(Textarea, {
    attachTo: document.body,
    props: {
      modelValue: '',
      autosize: { minRows: 2, maxRows: 3 },
    },
  })
  const input = field.get('textarea').element
  const height = () => input.clientHeight
  await expect.poll(() => input.style.height).toMatch(/px$/)
  const minimum = height()
  expect(minimum).toBeGreaterThan(0)
  await field.setProps({ modelValue: 'a\nb\nc' })
  await expect.poll(height).toBeGreaterThan(minimum)
  const maximum = height()
  await field.setProps({ modelValue: 'a\nb\nc\nd\ne' })
  await expect.poll(() => input.scrollHeight).toBeGreaterThan(maximum)
  expect(height()).toBe(maximum)
  await field.setProps({ modelValue: 'a' })
  await expect.poll(height).toBe(minimum)
  await field.setProps({ autosize: false })
  await expect.poll(() => input.style.height).toBe('')
})

it('recalculates the height when the same text wraps at a different width', async () => {
  applyTheme(document.documentElement, createTheme())
  const field = mount(Textarea, {
    attachTo: document.body,
    props: {
      modelValue: 'Text that wraps as the container changes size. '.repeat(4),
      rows: 1,
      autosize: true,
    },
    attrs: { style: 'width: 400px' },
  })
  const input = field.get('textarea').element
  await expect.poll(() => input.style.height).toMatch(/px$/)
  const wideHeight = input.clientHeight
  field.element.style.width = '100px'
  await expect.poll(() => input.clientHeight).toBeGreaterThan(wideHeight)
  field.element.style.width = '400px'
  await expect.poll(() => input.clientHeight).toBe(wideHeight)
})
