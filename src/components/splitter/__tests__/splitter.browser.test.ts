import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, ref } from 'vue'
import { Splitter, SplitterPanel } from '../index'
import '../../../styles/index.css'

it('分隔条键盘调整、限制和折叠还原，保留相邻面板总宽度', async () => {
  const view = mount(Splitter, {
    attachTo: document.body,
    attrs: { style: 'width:600px;height:240px' },
    slots: {
      default: () => [
        h(SplitterPanel, {
          size: '30%',
          min: '100px',
          max: '50%',
          collapsible: true,
        }),
        h(SplitterPanel, { min: 120 }),
        h(SplitterPanel, { size: 100, resizable: false }),
      ],
    },
  })
  const panels = view.findAllComponents(SplitterPanel)
  const widths = () => panels.map(panel => panel.element.getBoundingClientRect().width)
  await expect.poll(widths).toEqual([180, 320, 100])
  const button = view.get('.z-splitter__collapse').element.getBoundingClientRect()
  expect(button.height).toBeGreaterThan(button.width * 2)
  const bars = view.findAll('[role="separator"]')
  await bars[0]!.trigger('keydown', { key: 'End' })
  expect(widths()).toEqual([300, 200, 100])
  expect(panels[0]!.emitted('update:size')?.[0]).toEqual([300])
  expect(view.emitted('resizeStart')?.[0]).toEqual([
    0,
    [180, 320, 100],
  ])
  expect(view.emitted('resizeEnd')?.[0]).toEqual([
    0,
    [300, 200, 100],
  ])
  await bars[1]!.trigger('keydown', { key: 'Home' })
  expect(widths()).toEqual([300, 200, 100])
  await view.get('button').trigger('click')
  expect(widths()).toEqual([0, 500, 100])
  expect(view.emitted('collapse')?.[0]).toEqual([
    0,
    'start',
    [0, 500, 100],
  ])
  await view.get('button').trigger('click')
  expect(widths()).toEqual([300, 200, 100])
})

it('纵向布局按高度分配，方向键按纵轴移动', async () => {
  const view = mount(Splitter, {
    attachTo: document.body,
    props: { layout: 'vertical' },
    attrs: { style: 'width:280px;height:240px' },
    slots: {
      default: () => [
        h(SplitterPanel, { collapsible: true }),
        h(SplitterPanel),
      ],
    },
  })
  const size = () => view.get('.z-splitter-panel').element.getBoundingClientRect().height
  await expect.poll(size).toBe(120)
  const button = view.get('.z-splitter__collapse').element.getBoundingClientRect()
  expect(button.width).toBeGreaterThan(button.height * 2)
  await view.get('[role="separator"]').trigger('keydown', { key: 'ArrowUp' })
  expect(size()).toBe(110)
})

it('拖动后的自动面板响应外部尺寸更新', async () => {
  const size = ref<string | number>(200)
  const view = mount(Splitter, {
    attachTo: document.body,
    attrs: { style: 'width:600px;height:200px' },
    slots: {
      default: () => [
        h(SplitterPanel, {
          'size': size.value,
          'onUpdate:size': (next: number | string) => { size.value = next },
        }),
        h(SplitterPanel),
      ],
    },
  })
  const widths = () => view.findAll('.z-splitter-panel').map(panel => panel.element.getBoundingClientRect().width)
  await expect.poll(widths).toEqual([200, 400])
  await view.get('[role=separator]').trigger('keydown', { key: 'ArrowRight' })
  expect(size.value).toBe(210)
  expect(widths()).toEqual([210, 390])
  size.value = 300
  await expect.poll(widths).toEqual([300, 300])
})
