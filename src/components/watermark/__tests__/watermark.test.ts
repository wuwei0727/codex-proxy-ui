import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h } from 'vue'
import { ZWatermark } from '..'

it('使用文档默认值，缺少绘图上下文时仍保留插槽交互', async () => {
  let clicks = 0
  const item = mount(ZWatermark, {
    slots: {
      default: () => h('button', {
        onClick: () => clicks++,
      }, 'Copy'),
    },
  })
  expect(item.props()).toMatchObject({
    content: 'Codex Proxy UI',
    rotate: -22,
    gap: [100, 100],
    zIndex: 9,
  })
  await item.get('button').trigger('click')
  expect(clicks).toBe(1)
})
