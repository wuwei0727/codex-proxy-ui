import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, shallowRef } from 'vue'
import { ZTour, ZTourStep } from '..'
import { applyTheme, createTheme } from '../../../theme'
import '../../../styles/index.css'

it('切步时高亮区和卡片一起移动，保留指示器，途中反向切换从当前帧接续', async () => {
  applyTheme(document.documentElement, createTheme())
  await page.viewport(800, 520)
  const host = document.createElement('div')
  document.body.append(host)
  const targets = [180, 470].map((left, index) => {
    const target = document.createElement('button')
    target.style.cssText = `position:fixed;left:${left}px;top:80px;width:${60 + 60 * index}px;height:40px`
    host.append(target)
    return target
  })
  try {
    const tour = mount(ZTour, {
      props: { modelValue: true, appendTo: host, current: 0 },
      slots: {
        default: () => targets.map(target => h(ZTourStep, { target })),
      },
    })
    await nextTick()
    const panel = host.querySelector<HTMLElement>('[role="dialog"]')!
    const hole = host.querySelector<SVGPathElement>('path')!
    const dot = host.querySelector('footer span')!
    await expect.poll(() => panel.offsetLeft).toBe(34)
    const first = hole.getAttribute('d')
    vi.useFakeTimers({
      toFake: ['Date', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    await tour.setProps({ current: 1 })
    await nextTick()
    vi.advanceTimersByTime(48)
    await nextTick()
    const midway = panel.offsetLeft
    expect(midway).toBeGreaterThan(34)
    expect(midway).toBeLessThan(354)
    expect(hole.getAttribute('d')).not.toBe(first)
    expect(host.querySelector('footer span')).toBe(dot)
    expect(document.elementFromPoint(210, 100)).not.toBe(targets[0])
    await tour.setProps({ current: 0 })
    await nextTick()
    expect(panel.offsetLeft).toBe(midway)
    vi.advanceTimersByTime(250)
    await nextTick()
    expect(panel.offsetLeft).toBe(34)
    expect(hole.getAttribute('d')).toBe(first)
    expect(document.elementFromPoint(210, 100)).toBe(targets[0])
  }
  finally {
    vi.useRealTimers()
    host.remove()
  }
})

it('目标可点击，遮罩阻止其他点击，切换步骤后锁定开孔，Escape 归还焦点', async () => {
  applyTheme(document.documentElement, createTheme())
  await page.viewport(720, 520)
  const opened = shallowRef(false)
  const overflow = document.body.style.overflow
  const target = shallowRef<HTMLElement>()
  mount({
    render: () => [
      h('button', {
        id: 'launch',
        ref: target,
        style: 'position:fixed;left:320px;top:24px;',
        onClick: () => { opened.value = true },
      }, 'Start'),
      h(ZTour, {
        'modelValue': opened.value,
        'onUpdate:modelValue': (v: boolean) => { opened.value = v },
        'targetAreaClickable': true,
        'placement': 'top',
        'gap': {
          offset: [8, 12],
          radius: 8,
        },
      }, {
        default: () => [
          h(ZTourStep, { title: 'First', target: '#launch' }),
          h(ZTourStep, {
            title: 'Second',
            target: () => target.value ?? null,
            mask: false,
            showClose: false,
          }),
        ],
      }),
    ],
  }, {
    attachTo: document.body,
    global: {
      stubs: { transition: false },
    },
  })
  const launch = page.getByRole('button', { name: 'Start' })
  await launch.click()
  const panel = page.getByRole('dialog', { name: 'First' })
  await expect.element(panel).toBeVisible()
  await expect.element(panel).toHaveAttribute('data-z-placement', 'bottom')
  await expect.element(panel.getByRole('button', { name: 'Close' })).toHaveFocus()
  const rect = launch.element().getBoundingClientRect()
  expect(document.elementFromPoint(rect.x + 5, rect.y + 5)).toBe(launch.element())
  expect(document.elementFromPoint(2, 2)?.tagName).toBe('path')
  expect(document.body.style.overflow).toBe('hidden')
  await expect.poll(() => Math.round(panel.element().getBoundingClientRect().top - rect.bottom)).toBe(22)
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(page.getByRole('button', { name: 'Previous' })).toHaveFocus()
  expect(document.body.style.overflow).toBe(overflow)
  expect(document.elementFromPoint(2, 2)?.tagName).not.toBe('path')
  await userEvent.keyboard('{ArrowLeft}{Escape}')
  await expect.element(launch).toHaveFocus()
  expect(opened.value).toBe(false)
  expect(document.body.style.overflow).toBe(overflow)
})

it('指定挂载点和层级，禁用目标点击与 Esc，长标题适应窄屏并可居中', async () => {
  applyTheme(document.documentElement, createTheme({ scheme: 'dark' }))
  await page.viewport(320, 540)
  const host = document.createElement('div')
  const button = document.createElement('button')
  button.style.cssText = 'position:fixed;left:12px;top:480px;width:80px;height:32px;'
  host.append(button)
  document.body.append(host)
  try {
    const tour = mount(ZTour, {
      global: {
        stubs: { transition: false },
      },
      props: {
        modelValue: true,
        type: 'primary',
        appendTo: host,
        zIndex: 4020,
        closeOnPressEscape: false,
        targetAreaClickable: false,
        mask: {
          color: '#123456',
          style: { opacity: 0.6 },
        },
      },
      slots: {
        default: () => [
          h(ZTourStep, {
            target: button,
            title: 'Details',
            description: 'long'.repeat(32),
          }),
          h(ZTourStep, { title: 'Center' }),
        ],
      },
    })
    const panel = page.getByRole('dialog', { name: 'Details' })
    await expect.element(panel).toBeVisible()
    expect(host.contains(panel.element())).toBe(true)
    expect(getComputedStyle(panel.element().parentElement!).zIndex).toBe('4020')
    expect(host.querySelector('path')?.getAttribute('fill')).toBe('#123456')
    expect(document.elementFromPoint(32, 495)).not.toBe(button)
    expect(panel.element().getBoundingClientRect().right).toBeLessThanOrEqual(312)
    expect(panel.element().getBoundingClientRect().bottom).toBeLessThan(480)
    await userEvent.keyboard('{Escape}')
    expect(tour.emitted('close')).toBeUndefined()
    await panel.getByRole('button', { name: 'Next' }).click()
    const center = page.getByRole('dialog', { name: 'Center' })
    await expect.poll(() => {
      const r = center.element().getBoundingClientRect()
      return r.top + r.height / 2
    }).toBeCloseTo(innerHeight / 2, 0)
  }
  finally {
    host.remove()
  }
})
