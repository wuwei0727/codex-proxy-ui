import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { applyTheme, createTheme } from '../../../theme'
import InputTag from '../../input-tag/InputTag.vue'
import Select from '../../select/Select.vue'
import Textarea from '../../textarea/Textarea.vue'
import Input from '../Input.vue'
import '../../../styles/index.css'

it.each(['light', 'dark'] as const)('%s 禁用时占位符与字段值同色，恢复编辑后回到提示色', async (scheme) => {
  applyTheme(document.documentElement, createTheme({ scheme }))
  const props = { placeholder: '请输入', disabled: true }
  const fields = [
    mount(Input, { attachTo: document.body, props }),
    mount(Textarea, { attachTo: document.body, props }),
    mount(InputTag, { attachTo: document.body, props }),
    mount(Select, {
      attachTo: document.body,
      props: {
        ...props,
        modelValue: undefined,
        filterable: true,
        options: [],
      },
    }),
  ]
  const inputs = fields.map(field => field.get('input, textarea').element)
  const hint = (input: Element) => getComputedStyle(input, '::placeholder').color
  const disabledColor = getComputedStyle(inputs[0]!).color
  for (const input of inputs)
    expect(hint(input)).toBe(disabledColor)

  for (const field of fields)
    await field.setProps({ disabled: false })
  await expect.poll(() => inputs.every(input => hint(input) !== disabledColor)).toBe(true)
})
