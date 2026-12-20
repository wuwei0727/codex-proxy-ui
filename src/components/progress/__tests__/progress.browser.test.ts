import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Progress from '../Progress.vue'
import '../../../styles/index.css'

it('窄列中的微小进度保留可见宽度，读屏值仍用真实百分比，归零后清空', async () => {
  const bar = mount(Progress, {
    attachTo: document.body,
    props: { percentage: 0.01, showText: false },
    attrs: { style: 'width: 100px; --z-progress-min-width: 4px; --z-motion-fast: 0ms' },
  })
  const fill = bar.get('[role=progressbar] > div > div').element
  expect(fill.getBoundingClientRect().width).toBe(4)
  expect(bar.attributes('aria-valuenow')).toBe('0.01')
  await bar.setProps({ percentage: 30 })
  expect(fill.getBoundingClientRect().width).toBe(30)
  await bar.setProps({ percentage: 0 })
  expect(fill.getBoundingClientRect().width).toBe(0)
})
