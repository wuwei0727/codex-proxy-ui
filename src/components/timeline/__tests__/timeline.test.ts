import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { Fragment, h } from 'vue'
import { ZTimeline, ZTimelineItem } from '..'

it('反转整组和循环生成的事件，键盘阅读顺序与显示顺序一致', async () => {
  const event = (title: string) => h(ZTimelineItem, { key: title }, () => h('button', title))
  const timeline = mount(ZTimeline, {
    slots: {
      default: () => [
        event('创建'),
        h(Fragment, [
          event('提交'),
          event('通过'),
        ]),
      ],
    },
  })
  const titles = () => timeline.findAll('ol > li button').map(button => button.text())
  expect(titles()).toEqual(['创建', '提交', '通过'])
  await timeline.setProps({ reverse: true })
  expect(timeline.get('.z-timeline.is-reverse .z-timeline-item__content').text()).toBe('通过')
  expect(titles()).toEqual(['通过', '提交', '创建'])
  await timeline.setProps({ reverse: false })
  expect(titles()).toEqual(['创建', '提交', '通过'])
})

it('时间戳支持置顶、置底和隐藏，自定义节点替换默认图标', () => {
  const timeline = mount(ZTimeline, {
    slots: {
      default: () => [
        h(ZTimelineItem, { timestamp: '08:00', icon: 'i' }, () => '创建'),
        h(ZTimelineItem, { timestamp: '09:00', placement: 'top' }, () => '提交'),
        h(ZTimelineItem, { timestamp: '10:00', hideTimestamp: true, icon: 'i' }, {
          default: () => '通过',
          dot: () => h('strong', '✓'),
        }),
      ],
    },
  })
  const [first, second, last] = timeline.findAll('li')
  expect(first!.text()).toBe('创建08:00')
  expect(first!.find('i').exists()).toBe(true)
  expect(second!.text()).toBe('09:00提交')
  expect(last!.text()).toBe('✓通过')
  expect(last!.get('.z-timeline-item__dot strong').text()).toBe('✓')
  expect(last!.find('.z-timeline-item__timestamp').exists()).toBe(false)
  expect(last!.find('i').exists()).toBe(false)
})
