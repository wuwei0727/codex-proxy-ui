import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { Fragment, h, nextTick } from 'vue'
import { ZTour, ZTourStep } from '..'

const global = {
  stubs: { teleport: true },
}

it('只挂载当前步骤，支持片段、插槽、按钮回调与完成事件顺序', async () => {
  const calls: string[] = []
  const detail = vi.fn(() => 'Custom description')
  const tour = mount(ZTour, {
    global,
    props: {
      'modelValue': true,
      'onUpdate:modelValue': () => calls.push('update'),
      'onClose': (n: number) => calls.push(`close ${n}`),
      'onFinish': () => calls.push('finish'),
    },
    slots: {
      default: () => h(Fragment, [
        h(ZTourStep, { title: 'Start', showClose: false }),
        h(ZTourStep, {
          title: 'Finish',
          onClose: () => calls.push('step'),
          nextButtonProps: {
            children: h('strong', 'Done'),
            onClick: () => calls.push('next'),
          },
        }, {
          default: detail,
          header: () => 'Custom title',
        }),
      ]),
      indicators: ({ current, total }) => `${current + 1}/${total}`,
    },
  })
  await nextTick()
  expect(detail).not.toHaveBeenCalled()
  expect(tour.text()).toContain('1/2')
  expect(tour.findAll('button')).toHaveLength(1)
  await tour.get('button').trigger('click')
  expect(tour.emitted('update:current')).toEqual([
    [1],
  ])
  expect(tour.emitted('change')).toEqual([
    [1],
  ])
  expect(tour.text()).toContain('Custom title')
  expect(tour.text()).toContain('Custom description')
  expect(tour.text()).toContain('2/2')
  await tour.get('strong').trigger('click')
  expect(calls).toEqual([
    'update',
    'close 1',
    'step',
    'finish',
    'next',
  ])
  await tour.setProps({ modelValue: false })
  expect(tour.emitted('update:current')).toEqual([
    [1],
    [0],
  ])
  expect(tour.emitted('change')).toEqual([
    [1],
  ])
})

it('受控步骤等调用方写回，单步可显式关闭遮罩并覆盖样式', async () => {
  const prev = vi.fn()
  const tour = mount(ZTour, {
    global,
    props: {
      modelValue: true,
      current: 0,
      showClose: false,
      contentStyle: { width: '300px' },
    },
    slots: {
      default: () => [
        h(ZTourStep, { title: 'One', class: 'first' }),
        h(ZTourStep, {
          title: 'Two',
          class: 'second',
          type: 'primary',
          showClose: true,
          mask: false,
          contentStyle: { width: '280px' },
          prevButtonProps: { children: 'Back', onClick: prev },
        }),
      ],
    },
  })
  await nextTick()
  expect(tour.get('[role="dialog"]').attributes('aria-modal')).toBe('true')
  expect(tour.get('.z-tour-step.first .z-tour-step__title').text()).toBe('One')
  const indicators = () => tour.findAll('.z-tour__indicator')
  expect(indicators()[0]!.classes()).toContain('is-active')
  await tour.get('button').trigger('click')
  expect(tour.emitted('update:current')).toEqual([
    [1],
  ])
  expect(tour.emitted('change')).toBeUndefined()
  expect(tour.text()).toContain('One')
  await tour.setProps({ current: 1 })
  expect(tour.emitted('change')).toEqual([
    [1],
  ])
  expect(tour.get('[role="dialog"]').attributes('aria-modal')).toBeUndefined()
  expect(tour.find('.z-tour-step.first').exists()).toBe(false)
  expect(tour.get('.z-tour--primary .z-tour-step.second .z-tour-step__title').text()).toBe('Two')
  expect(indicators()[0]!.classes()).not.toContain('is-active')
  expect(indicators()[1]!.classes()).toContain('is-active')
  expect(tour.get('[role="dialog"]').attributes('style')).toContain('280px')
  await tour.get('.z-tour__prev').trigger('click')
  expect(prev).toHaveBeenCalledOnce()
  await tour.get('button[aria-label="Close"]').trigger('click')
  expect(tour.emitted('close')).toEqual([
    [1],
  ])
  expect(tour.emitted('finish')).toBeUndefined()
})

it('无步骤时不锁定页面，选择器失效时居中并隐藏箭头', async () => {
  const old = document.body.style.overflow
  const tour = mount(ZTour, {
    global,
    props: { modelValue: true, current: 1 },
    slots: {
      default: () => h(ZTourStep, { target: '[', title: 'Center' }),
    },
  })
  await nextTick()
  expect(document.body.style.overflow).toBe(old)
  await tour.setProps({ current: 0 })
  expect(tour.get('[role="dialog"]').attributes('data-z-placement')).toBeUndefined()
  expect(tour.text()).toContain('Center')
})
