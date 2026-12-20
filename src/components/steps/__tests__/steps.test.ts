import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { h, nextTick, shallowRef } from 'vue'
import { ZStep, ZSteps } from '..'
import { zhHans } from '../../../locale'
import ConfigProvider from '../../config-provider/ConfigProvider.vue'

it('按当前序号推导状态，变更时提供新旧序号，全部完成后没有当前步骤', async () => {
  const steps = mount(ZSteps, {
    attrs: { 'aria-label': '导入' },
    slots: {
      default: () => ['Select', 'Review', 'Import'].map(title => h(ZStep, { title })),
    },
  })
  expect(steps.get('ol').attributes('aria-label')).toBe('导入')
  expect(steps.get('[aria-current=step]').text()).toContain('Select')
  expect(steps.emitted('change')).toBeUndefined()
  await steps.setProps({ active: 1, finishStatus: 'success', processStatus: 'error' })
  const [first, second, last] = steps.findAll('li')
  expect(first!.text()).toContain('Success')
  expect(second!.text()).toContain('Error')
  expect(second!.attributes('aria-current')).toBe('step')
  expect(steps.get('.z-step.is-active.is-error .z-step__title').text()).toContain('Review')
  expect(last!.text()).toContain('Waiting')
  await steps.setProps({ active: 3 })
  expect(steps.emitted('change')).toEqual([
    [1, 0],
    [3, 1],
  ])
  expect(steps.find('[aria-current=step]').exists()).toBe(false)
  expect(steps.find('.z-step.is-active').exists()).toBe(false)
  expect(steps.findAll('.z-step.is-success')).toHaveLength(3)
  expect(steps.findAll('li').every(item => item.text().includes('Success'))).toBe(true)
})

it('纵向步骤支持独立状态、插槽、语言和间距，简洁模式省略描述和固定间距', async () => {
  const simple = shallowRef(false)
  const steps = mount(ConfigProvider, {
    props: { locale: zhHans },
    slots: {
      default: () => h(ZSteps, {
        active: 1,
        direction: 'vertical',
        space: 80,
        simple: simple.value,
      }, () => [
        h(ZStep, { title: '选择', description: '选择文件', icon: 'i' }),
        h(ZStep, { status: 'error' }, {
          title: () => '校验',
          description: () => '文件格式有误',
          icon: () => h('b', '!'),
        }),
      ]),
    },
  })
  const [first, last] = steps.findAll('li')
  expect(first!.get('i')).toBeDefined()
  expect(first!.text()).toContain('已完成')
  expect(first!.text()).toContain('选择文件')
  expect(last!.get('b').text()).toBe('!')
  expect(last!.text()).toContain('出错')
  expect(last!.text()).toContain('校验')
  expect(last!.text()).toContain('文件格式有误')
  expect(last!.element.style.flexBasis).toBe('80px')
  simple.value = true
  await nextTick()
  expect(last!.element.style.flexBasis).toBe('')
  expect(steps.text()).not.toContain('文件')
})

it('重排和移除后按新顺序确定当前步骤', async () => {
  const titles = shallowRef(['A', 'B', 'C'])
  const steps = mount(ZSteps, {
    props: { active: 1 },
    slots: {
      default: () => titles.value.map(title => h(ZStep, { key: title, title })),
    },
  })
  titles.value = ['C', 'A', 'B']
  await nextTick()
  expect(steps.get('[aria-current=step]').text()).toContain('A')
  titles.value = ['A', 'B']
  await nextTick()
  expect(steps.get('[aria-current=step]').text()).toContain('B')
})
