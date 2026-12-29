import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick, reactive, shallowRef } from 'vue'
import { applyTheme, createTheme } from '../../../theme'
import { compositeOnBackground, contrastRatio } from '../../../theme/core/color'
import Button from '../../button/Button.vue'
import ConfigProvider from '../../config-provider/ConfigProvider.vue'
import Input from '../../input/Input.vue'
import Select from '../../select/Select.vue'
import FormItem from '../components/FormItem.vue'
import Form from '../Form.vue'
import '../../../styles/index.css'

function mountForm() {
  const model = reactive<{ name: string, group: string | undefined }>({ name: 'Ada', group: 'team' })
  const options = [
    { value: 'team', label: 'Team' },
    { value: 'locked', label: 'Locked', disabled: true },
    { value: 'production', label: 'Production-accounts-with-a-long-unbroken-group-name' },
  ]
  return mount(Form, {
    attachTo: document.body,
    attrs: { style: 'padding: 16px; background: var(--z-color-bg-container)' },
    props: {
      model,
      rules: {
        name: { required: true, trigger: 'blur', message: 'Enter a name' },
      },
    },
    slots: {
      default: () => [
        h(FormItem, { prop: 'name', label: 'Name' }, () => h(Input, {
          'modelValue': model.name,
          'onUpdate:modelValue': value => model.name = value,
        })),
        h(FormItem, { prop: 'group', label: 'Group' }, () => h(Select<false, string>, {
          'options': options,
          'modelValue': model.group,
          'onUpdate:modelValue': value => model.group = value,
        })),
        h(Button, { disabled: true }, () => 'Preview'),
        h(Button, { type: 'primary', nativeType: 'submit' }, () => 'Save'),
      ],
    },
  })
}

// 只取控件内留白处的实绘像素，避开不同平台的字形和抗锯齿差异。
async function sampleForm(form: Element) {
  const image = new Image()
  image.src = `data:image/png;base64,${await page.screenshot({ element: form, save: false })}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0)
  const bounds = form.getBoundingClientRect()
  return (x: number, y: number, expected: readonly number[]) => {
    const px = (x - bounds.x) * canvas.width / bounds.width
    const py = (y - bounds.y) * canvas.height / bounds.height
    const actual = context.getImageData(px, py, 1, 1).data
    expected.forEach((channel, i) => {
      expect(Math.abs(actual[i]! - channel), `(${x}, ${y}) rgb(${actual.slice(0, 3)})`).toBeLessThanOrEqual(2)
    })
  }
}

const palettes = [
  {
    scheme: 'light',
    panel: [255, 255, 255],
    field: [243, 245, 250],
  },
  {
    scheme: 'dark',
    panel: [17, 26, 41],
    field: [24, 36, 55],
  },
] as const

it.each(palettes.flatMap(palette => [320, 768].map(width => ({ ...palette, width }))))(
  '$scheme / $width 像素下表单控件对齐，默认主题保持底色与正文对比度',
  async ({ scheme, width, panel, field }) => {
    await page.viewport(width, 560)
    applyTheme(document.documentElement, createTheme({ scheme }))
    const form: Element = mountForm().element
    const input = page.getByRole('textbox', { name: /Name/ })
    const group = page.getByRole('combobox', { name: 'Group' })
    const save = page.getByRole('button', { name: 'Save' })
    await expect.element(input).toHaveValue('Ada')
    await expect.element(group).toBeVisible()
    const select = group.element().getBoundingClientRect()
    const button = save.element().getBoundingClientRect()
    expect(select.height).toBe(38)
    expect(button.height).toBe(select.height)
    expect(button.left).toBe(select.left)
    expect(button.right).toBe(select.right)
    expect(form.scrollWidth).toBeLessThanOrEqual(width)
    // 浏览器复用指针位置，切换视口后可能正好悬停在输入框上。等底色复原再采样。
    await userEvent.hover(page.getByText(/Name/))
    await Promise.all(form.getAnimations({ subtree: true })
      .filter(animation => animation instanceof CSSTransition)
      .map(animation => animation.finished))
    const sample = await sampleForm(form)
    const box = form.getBoundingClientRect()
    const text = input.element().getBoundingClientRect()
    sample(box.x + 4, box.y + 4, panel)
    sample(select.left + 8, text.y + text.height / 2, field)
    sample(select.left + 8, select.y + select.height / 2, field)
    sample(button.left + 8, button.y + button.height / 2, [77, 113, 210])
    const style = getComputedStyle(save.element())
    const surface = compositeOnBackground(style.backgroundColor, getComputedStyle(form).backgroundColor)
    expect(contrastRatio(compositeOnBackground(style.color, surface), surface)).toBeGreaterThanOrEqual(4.5)
  },
)

it('表单可以继承、开启或关闭上层配置的标签和说明溢出提示', async () => {
  const field = () => h(FormItem, {
    label: 'Public display name',
    description: 'Shown to other users',
    style: 'width: 90px',
  }, () => h(Input))
  const host = mount(ConfigProvider, {
    attachTo: document.body,
    slots: {
      default: () => [
        h(Form, {}, field),
        h(Form, { showOverflowTooltip: true }, field),
        h(Form, { showOverflowTooltip: false }, field),
      ],
    },
  })
  const triggers = () => host.findAll('form').map(form => form.findAll('[tabindex="0"]').length)
  await expect.poll(triggers).toEqual([0, 2, 0])
  await host.setProps({
    form: { showOverflowTooltip: true },
  })
  await expect.poll(triggers).toEqual([2, 2, 0])
})

it('只截断默认标签文字，保留后缀、必填标记、帮助入口和控件关联', async () => {
  const full = 'Reserved auto review slots'
  const label = shallowRef(full)
  const host = mount(Form, {
    attachTo: document.body,
    props: {
      showOverflowTooltip: true,
      labelSuffix: '：',
      labelPosition: 'right',
      labelWidth: 140,
    },
    slots: {
      default: () => h(FormItem, { label: label.value, required: true, description: 'Slots' }, {
        'default': () => h(Input),
        'label-extra': () => h('button', { type: 'button' }, 'Help'),
      }),
    },
  })
  await nextTick()
  const text = page.getByText(`${full}：`).element() as HTMLElement
  const panel = page.getByRole('tooltip')
  const input = page.getByRole('textbox', { name: /Reserved auto review slots/ })
  await expect.element(text).toHaveAttribute('tabindex', '0')
  expect(getComputedStyle(text).textOverflow).toBe('ellipsis')
  expect(host.get('.z-form-item__description').attributes('tabindex')).toBeUndefined()
  const star = host.get('.z-form-item__asterisk').element.getBoundingClientRect()
  expect(star.left).toBeGreaterThanOrEqual(text.getBoundingClientRect().right)
  expect(star.right).toBeLessThanOrEqual(host.get('button').element.getBoundingClientRect().left)
  await userEvent.tab()
  await expect.element(text).toHaveFocus()
  await expect.element(panel).toHaveTextContent(`${full}：`)
  await userEvent.keyboard('{Escape}')
  await expect.element(panel).not.toBeInTheDocument()
  await userEvent.click(text)
  await expect.element(input).toHaveFocus()
  await userEvent.hover(input)
  label.value = 'Slots'
  await expect.element(text).not.toHaveAttribute('tabindex')
  label.value = full
  await expect.element(text).toHaveAttribute('tabindex', '0')
  await userEvent.hover(text)
  await expect.element(panel).toHaveTextContent(`${full}：`)
  await host.setProps({ labelWidth: 'auto' })
  await expect.element(text).not.toHaveAttribute('tabindex')
  await expect.element(panel).not.toBeInTheDocument()
})

it('自定义标签插槽自行排版，溢出提示不使用被覆盖的标签文字', async () => {
  const host = mount(Form, {
    attachTo: document.body,
    props: { showOverflowTooltip: true },
    slots: {
      default: () => h(FormItem, { label: 'Original label', style: 'width: 80px' }, {
        default: () => h(Input),
        label: () => h('span', 'Custom field label'),
      }),
    },
  })
  await nextTick()
  const label = host.get('label')
  expect(label.text()).toBe('Custom field label')
  expect(getComputedStyle(label.get('span').element).whiteSpace).toBe('normal')
  expect(label.find('[tabindex]').exists()).toBe(false)
})

it('字段说明默认换行，启用后仅溢出的说明可聚焦并提示全文', async () => {
  const full = 'Queue timeout starts when the request first enters the queue'
  const description = shallowRef(full)
  const width = shallowRef(180)
  const host = mount(ConfigProvider, {
    attachTo: document.body,
    slots: {
      default: () => h(ConfigProvider, {}, () => h(FormItem, {
        label: 'Timeout',
        description: description.value,
        style: { width: `${width.value}px` },
      }, () => h(Input, { modelValue: '30' }))),
    },
  })
  const text = host.get<HTMLParagraphElement>('.z-form-item__description').element
  const panel = page.getByRole('tooltip')
  expect(getComputedStyle(text).whiteSpace).toBe('normal')
  expect(text.hasAttribute('tabindex')).toBe(false)
  await host.setProps({
    form: { showOverflowTooltip: true },
  })
  await expect.element(text).toHaveAttribute('tabindex', '0')
  expect(getComputedStyle(text).textOverflow).toBe('ellipsis')
  expect(host.get('input').attributes('aria-describedby')).toBe(text.id)
  await userEvent.tab()
  await expect.element(text).toHaveFocus()
  await expect.element(panel).toHaveTextContent(full)
  await userEvent.keyboard('{Escape}')
  await expect.element(panel).not.toBeInTheDocument()
  await expect.element(text).toHaveFocus()

  await userEvent.hover(page.getByRole('textbox', { name: 'Timeout' }))
  description.value = 'Short'
  await expect.element(text).not.toHaveAttribute('tabindex')
  description.value = full
  await expect.element(text).toHaveAttribute('tabindex', '0')
  // 模拟字体加载后文字占用变窄，容器宽度不变。
  text.style.fontSize = '4px'
  await expect.element(text).not.toHaveAttribute('tabindex')
  text.style.removeProperty('font-size')
  await expect.element(text).toHaveAttribute('tabindex', '0')
  await userEvent.hover(text)
  await expect.element(panel).toHaveTextContent(full)
  width.value = 800
  await expect.element(text).not.toHaveAttribute('tabindex')
  await expect.element(panel).not.toBeInTheDocument()
  width.value = 180
  await expect.element(text).toHaveAttribute('tabindex', '0')
  await host.setProps({
    form: { showOverflowTooltip: false },
  })
  await expect.element(text).not.toHaveAttribute('tabindex')
  expect(getComputedStyle(text).whiteSpace).toBe('normal')
})

it('窄屏下用键盘纠正必填错误、跳过禁用项、取消或提交选择并聚焦主操作', async () => {
  await page.viewport(320, 560)
  applyTheme(document.documentElement, createTheme({ scheme: 'dark' }))
  mountForm()
  const input = page.getByRole('textbox', { name: /Name/ })
  const group = page.getByRole('combobox', { name: 'Group' })
  const save = page.getByRole('button', { name: 'Save' })
  await expect.element(input).toBeRequired()
  await input.fill('')
  await userEvent.keyboard('{Tab}')
  await expect.element(group).toHaveFocus()
  await expect.element(input).toHaveAttribute('aria-invalid', 'true')
  await expect.element(input).toHaveAccessibleDescription('Enter a name')
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.element(input).toHaveFocus()
  await input.fill('Ada')
  await userEvent.keyboard('{Tab}')
  await expect.element(input).not.toHaveAttribute('aria-invalid')
  await expect.element(input).not.toHaveAccessibleDescription()

  await userEvent.keyboard('{ArrowDown}')
  const list = page.getByRole('listbox')
  await expect.element(list).toBeVisible()
  await expect.element(group).toHaveAttribute('aria-expanded', 'true')
  await expect.element(group).toHaveAttribute('aria-controls', list.element().id)
  await expect.element(list.getByRole('option', { name: 'Team' })).toHaveAttribute('aria-selected', 'true')
  await expect.element(list.getByRole('option', { name: 'Locked' })).toBeDisabled()
  const target = list.getByRole('option', { name: /Production/ })
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(group).toHaveAttribute('aria-activedescendant', target.element().id)
  const label = target.element().textContent!.trim()
  const bounds = target.element().getBoundingClientRect()
  expect(bounds.left).toBeGreaterThanOrEqual(0)
  expect(bounds.right).toBeLessThanOrEqual(window.innerWidth)
  expect(bounds.bottom).toBeLessThanOrEqual(window.innerHeight)
  expect(target.element().scrollWidth).toBeLessThanOrEqual(target.element().clientWidth)

  await userEvent.keyboard('{Escape}')
  await expect.element(group).toHaveFocus()
  await expect.element(group).toHaveAttribute('aria-expanded', 'false')
  await expect.element(group).not.toHaveAttribute('aria-activedescendant')
  await expect.element(group).toHaveTextContent('Team')
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
  await expect.element(group).toHaveTextContent(label)
  await expect.element(group).toHaveAttribute('aria-expanded', 'false')
  await expect.element(page.getByRole('button', { name: 'Preview' })).toBeDisabled()
  const shadow = getComputedStyle(save.element()).boxShadow
  await userEvent.keyboard('{Tab}')
  await expect.element(save).toHaveFocus()
  await expect.poll(() => getComputedStyle(save.element()).boxShadow).not.toBe(shadow)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
})
