import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { Comment, Fragment, h, nextTick, shallowRef } from 'vue'
import { ZSpace as Space } from '../index'

it('按方向和换行状态分配间距，二维数组分别控制水平与垂直间距', async () => {
  const space = mount(Space, {
    slots: {
      default: () => [
        h('button', '新增'),
        h('button', '编辑'),
      ],
    },
  })
  const { style } = space.element
  expect(space.findAll('.z-space__item')).toHaveLength(2)
  expect(style.alignItems).toBe('center')
  expect(style.columnGap).toBe('8px')
  expect(style.rowGap).toBe('0px')
  await space.setProps({ wrap: true, size: 'default', alignment: 'start' })
  expect(style.alignItems).toBe('start')
  expect(style.columnGap).toBe('12px')
  expect(style.rowGap).toBe('12px')
  expect(style.flexWrap).toBe('wrap')
  await space.setProps({ size: 14, direction: 'vertical', wrap: false })
  expect(style.columnGap).toBe('0px')
  expect(style.rowGap).toBe('14px')
  await space.setProps({
    size: [20, 4],
    fill: true,
    fillRatio: 45,
    prefixCls: 'custom',
  })
  expect(style.columnGap).toBe('20px')
  expect(style.rowGap).toBe('4px')
  expect(space.get<HTMLElement>('div.custom__item').element.style.minWidth).toBe('45%')
  expect(space.classes()).toContain('z-space--vertical')
  expect(space.find('.z-space__item').exists()).toBe(false)
  expect(style.flexWrap).toBe('wrap')
})

it('展开嵌套片段，仅在可见项之间放置文字或节点', async () => {
  const visible = shallowRef(true)
  const space = mount(Space, {
    props: { spacer: '·' },
    slots: {
      default: () => [
        h('span', '列表'),
        h(Fragment, [
          h(Fragment, [
            visible.value
              ? h('span', '详情')
              : h(Comment),
          ]),
          h('span', '编辑'),
        ]),
      ],
    },
  })
  expect(space.text()).toBe('列表·详情·编辑')
  expect(space.findAll('.z-space__spacer')).toHaveLength(2)
  await space.setProps({
    spacer: h('i', { 'aria-hidden': 'true' }, '/'),
  })
  expect(space.findAll('i')).toHaveLength(2)
  visible.value = false
  await nextTick()
  expect(space.text()).toBe('列表/编辑')
})
