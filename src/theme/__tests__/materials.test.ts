import { describe, expect, it } from 'vitest'
import { compositeOnBackground, contrastRatio } from '../core/color'
import { createTheme, themeColorPresets, themePresets } from '../index'

describe.each(themePresets)('$id 材质', ({ id: preset }) => {
  it.each(['light', 'dark'] as const)('%s 自定义开关和品牌底色时单独计算前景色', (scheme) => {
    const base = createTheme({ scheme, preset }).tokens
    const tokenOverrides = {
      'switch-unchecked-bg': '#172554',
      'brand-mark-bg': '#F0FDFA',
      'input-tag-bg': '#2563EB22',
      'input-error-active-bg': '#FFEEDD',
      'input-error-active-shadow': '0 0 0 3px #FFDDCC',
    }
    const { tokens } = createTheme({
      scheme,
      preset,
      customization: { tokenOverrides },
    })
    expect(tokens).toMatchObject(tokenOverrides)
    expect(contrastRatio(tokens['switch-unchecked-color'], tokens['switch-unchecked-bg'])).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(tokens['brand-mark-color'], tokens['brand-mark-bg'])).toBeGreaterThanOrEqual(4.5)
    for (const key of [
      'color-text-light-solid',
      'input-bg',
      'input-active-shadow',
      'color-border',
    ] as const)
      expect(tokens[key]).toBe(base[key])
  })

  it('保留配色、密度、圆角与组件覆盖，关闭装饰阴影仍可见焦点', () => {
    const theme = createTheme({
      preset,
      colorId: 'custom',
      primaryColor: '#237466',
      customization: {
        seed: {
          colorBgBase: '#F0F6F3',
          controlHeight: 42,
          borderRadius: 5,
          shadowStrength: 0,
        },
        component: { cardBorderRadius: 11, tableRowHeight: 64 },
        tokenOverrides: { 'input-bg': '#2F314515' },
      },
    })
    expect(theme.seed).toBe('#237466')
    expect(theme.tokens).toMatchObject({
      'color-bg-container': '#F0F6F3',
      'control-height': '42px',
      'border-radius': '5px',
      'card-border-radius': '11px',
      'table-row-height': '64px',
      'input-bg': '#2F314515',
      'card-shadow': 'none',
      'layout-sider-shadow': 'none',
      'menu-item-selected-shadow': 'none',
      'button-active-shadow': 'none',
      'input-shadow': 'none',
    })
    expect(theme.tokens['input-active-shadow']).not.toBe('none')
    expect(theme.tokens['input-hover-shadow']).toBe(theme.tokens['input-active-shadow'])
  })

  it.each(['light', 'dark'] as const)('%s 模式下文字清晰，禁用输入框与常态可区分，表格各状态保持实色', (scheme) => {
    for (const { id: colorId } of themeColorPresets) {
      const { tokens } = createTheme({ scheme, preset, colorId })
      expect(tokens['color-split']).toBe(tokens['color-border-secondary'])
      expect(contrastRatio(tokens['color-text'], tokens['card-bg'])).toBeGreaterThanOrEqual(4.5)
      const disabledBg = tokens['color-bg-container-disabled']
      for (const host of ['card-bg', 'modal-bg'] as const) {
        const inputBg = compositeOnBackground(tokens['input-bg'], tokens[host])
        const fillContrast = contrastRatio(disabledBg, inputBg)
        expect(fillContrast).toBeGreaterThanOrEqual(scheme === 'light'
          ? 1.03
          : 1.1)
        expect(fillContrast).toBeLessThan(scheme === 'light'
          ? 1.08
          : 1.25)
      }
      const disabledContrast = contrastRatio(tokens['color-text-disabled'], disabledBg)
      expect(disabledContrast).toBeGreaterThanOrEqual(4.5)
      expect(disabledContrast).toBeLessThan(contrastRatio(tokens['color-text-quaternary'], disabledBg))
      expect(contrastRatio(tokens['button-primary-color'], tokens['button-primary-bg'])).toBeGreaterThanOrEqual(4.5)
      for (const name of [
        'table-header-bg',
        'table-row-bg',
        'table-row-stripe-bg',
        'table-row-hover-bg',
        'table-row-selected-bg',
        'table-row-selected-hover-bg',
      ] as const)
        expect(tokens[name]).toMatch(/^#[\dA-F]{6}$/i)
    }
  })

  it.each(['light', 'dark'] as const)('%s 输入框和卡片的覆盖只影响本组件', (scheme) => {
    const base = createTheme({ preset, scheme }).tokens
    const { tokens } = createTheme({
      preset,
      scheme,
      customization: {
        component: { cardBorderRadius: 4 },
        tokenOverrides: { 'input-bg': '#285A7C44', 'card-bg': '#83A595' },
      },
    })
    expect(tokens['input-bg']).toBe('#285A7C44')
    expect(tokens['card-border-radius']).toBe('4px')
    for (const key of [
      'segmented-track-bg',
      'option-card-bg',
      'option-card-hover-bg',
      'modal-border-radius',
      'notification-border-radius',
      'layout-sider-border-radius',
    ] as const)
      expect(tokens[key]).toBe(base[key])
    if (preset === 'soft')
      expect(tokens['card-bg-image']).not.toBe(base['card-bg-image'])
  })
})

it('默认浅色侧栏逐级加深，覆盖选中色不改变悬停和表头', () => {
  const { tokens } = createTheme({ scheme: 'light', preset: 'default' })
  expect(tokens['menu-item-hover-bg']).toBe('#F6F8FB')
  expect(tokens['menu-item-selected-bg']).toBe('#F1F5F9')
  const custom = createTheme({
    scheme: 'light',
    preset: 'default',
    customization: {
      tokenOverrides: { 'menu-item-selected-bg': '#E8F2FF' },
    },
  })
  expect(custom.tokens['menu-item-selected-bg']).toBe('#E8F2FF')
  expect(custom.tokens['menu-item-hover-bg']).toBe(tokens['menu-item-hover-bg'])
  expect(custom.tokens['table-header-bg']).toBe(tokens['table-header-bg'])
})

it('控件、菜单和弹层单独覆盖并保留其他组件的默认值', () => {
  const tokenOverrides = {
    'menu-item-hover-bg': '#638F6033',
    'menu-item-selected-shadow': 'none',
    'segmented-track-bg': '#3184AB60',
    'segmented-selected-bg': '#FAFFF6',
    'segmented-selected-shadow': '0 1px 2px #17322542',
    'option-card-hover-bg': '#FAF6F4',
    'button-shadow': 'none',
    'button-active-shadow': '0 2px 2px #11223320',
    'button-primary-bg': '#14364F',
    'button-primary-color': '#E6E4CB',
    'modal-shadow': 'none',
    'popover-shadow': '0 2px 8px #03211442',
  }
  const { tokens } = createTheme({
    preset: 'soft',
    customization: {
      component: { layoutSiderBorderRadius: 0, modalBorderRadius: 10, notificationBorderRadius: 8 },
      tokenOverrides,
    },
  })
  expect(tokens).toMatchObject({
    ...tokenOverrides,
    'layout-sider-border-radius': '0px',
    'modal-border-radius': '10px',
    'notification-border-radius': '8px',
  })
  const base = createTheme({ preset: 'soft' }).tokens
  for (const key of [
    'input-bg',
    'input-hover-bg',
    'card-border-radius',
    'option-card-selected-bg',
    'menu-item-selected-bg',
    'pagination-active-bg',
    'pagination-active-color',
    'color-text-light-solid',
    'box-shadow',
    'box-shadow-tertiary',
  ] as const)
    expect(tokens[key]).toBe(base[key])
})

describe.each(['light', 'dark'] as const)('柔光 %s 环境色', (scheme) => {
  const options = { scheme, colorId: 'custom', preset: 'soft' } as const

  it('自定义配色贯穿卡片、侧栏和控件，保持基础色与默认材质独立', () => {
    const warm = createTheme({ ...options, primaryColor: '#A23E60' })
    const cool = createTheme({ ...options, primaryColor: '#00956A' })
    const base = createTheme({ scheme })
    for (const theme of [warm, cool]) {
      const { tokens } = theme
      expect(theme.seedTokens.colorBgBase).toBe(base.seedTokens.colorBgBase)
      expect(tokens['card-bg']).toBe(tokens['layout-sider-bg'])
      expect(tokens['table-row-bg']).toBe(tokens['card-bg'])
      expect(contrastRatio(tokens['color-text'], tokens['color-bg-layout'])).toBeGreaterThanOrEqual(7)
      expect(contrastRatio(tokens['color-text'], tokens['modal-bg'])).toBeGreaterThanOrEqual(7)
      const plain = createTheme({ ...options, preset: 'default', primaryColor: theme.seed })
      expect(plain.tokens['card-bg']).toBe(base.tokens['card-bg'])
    }
    for (const key of [
      'color-bg-layout',
      'card-bg',
      'input-bg',
      'card-shadow',
    ] as const)
      expect(warm.tokens[key]).not.toBe(cool.tokens[key])
  })

  it('手动底色与组件覆盖优先，改变主色不重染指定表面', () => {
    const customization = {
      seed: {
        colorBgBase: scheme === 'light'
          ? '#FFF7F0'
          : '#202729',
      },
      tokenOverrides: { 'modal-bg': '#25344D', 'card-shadow': 'none' },
    }
    const warm = createTheme({ ...options, customization, primaryColor: '#A23E60' }).tokens
    const cool = createTheme({ ...options, customization, primaryColor: '#00956A' }).tokens
    expect(warm['modal-bg']).toBe('#25344D')
    expect(warm['card-bg']).toBe(customization.seed.colorBgBase)
    expect(warm['card-shadow']).toBe('none')
    for (const key of [
      'color-bg-layout',
      'card-bg',
      'input-bg',
      'layout-sider-shadow',
      'modal-bg',
    ] as const)
      expect(warm[key]).toBe(cool[key])
  })

  it('极端主色下的选项标题、说明和弹窗文字保持对比度', () => {
    for (const primaryColor of [
      '#000000',
      '#FFFFFF',
      '#FFFF00',
      '#FF0000',
    ]) {
      const { tokens } = createTheme({ ...options, primaryColor })
      expect(contrastRatio(tokens['color-primary-text'], tokens['modal-bg'])).toBeGreaterThanOrEqual(4.5)
      for (const key of ['option-card-selected-bg', 'option-card-hover-bg'] as const) {
        expect(contrastRatio(tokens['color-primary-on-container'], tokens[key])).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(tokens['color-text-secondary'], tokens[key])).toBeGreaterThanOrEqual(7)
      }
    }
  })

  it('弹窗和移动导航遮罩一致，分组、弹窗和下拉层仍可区分', () => {
    for (const { id: colorId } of themeColorPresets) {
      const { tokens } = createTheme({ scheme, colorId, preset: 'soft' })
      expect(tokens['layout-sider-mask-bg']).toBe(tokens['color-bg-mask'])
      expect(tokens['layout-sider-mask-filter']).toBe(tokens['modal-mask-filter'])
      expect(tokens['modal-mask-filter']).not.toBe('none')
      expect(tokens['modal-bg']).not.toBe(tokens['color-fill-quaternary'])
      expect(tokens['modal-shadow']).not.toBe(tokens['popover-shadow'])
      expect(tokens['popover-shadow']).not.toBe(tokens['button-shadow'])
    }
  })
})

it.each(['light', 'dark'] as const)('柔光 %s 调节阴影强度不改变导航选中底色', (scheme) => {
  const { tokens } = createTheme({ preset: 'soft', scheme })
  for (const shadowStrength of [0, 1, 50]) {
    const { tokens: adjusted } = createTheme({
      preset: 'soft',
      scheme,
      customization: {
        seed: { shadowStrength },
      },
    })
    expect(adjusted['menu-item-selected-bg']).toBe(tokens['menu-item-selected-bg'])
    expect(adjusted['menu-item-selected-shadow']).not.toBe(tokens['menu-item-selected-shadow'])
  }
})

it.each(['light', 'dark'] as const)('柔光 %s 保留原有底色和尺寸，侧栏无分隔，投影向下收短', (scheme) => {
  const { tokens } = createTheme({ preset: 'soft', scheme })
  const base = createTheme({ scheme }).tokens
  for (const name of [
    'color-bg-layout',
    'card-bg',
    'card-border-radius',
    'control-height',
    'table-row-height',
  ] as const)
    expect(tokens[name]).toBe(base[name])
  expect(tokens['layout-sider-bg']).toBe(tokens['color-bg-container'])
  expect(tokens['layout-sider-bg']).not.toBe(tokens['color-bg-layout'])
  expect(tokens['layout-sider-border-radius']).toBe(tokens['card-border-radius'])
  expect(tokens['layout-sider-shadow']).not.toBe('none')
  expect(tokens['layout-sider-bg-image']).toBe('none')
  expect(tokens['menu-item-selected-bg']).toBe(scheme === 'light'
    ? '#F9FAFC'
    : tokens['color-primary-container'])
  expect(tokens['menu-item-selected-shadow']).toBe(tokens['box-shadow-tertiary'])
  expect(tokens['button-active-shadow']).not.toBe(tokens['box-shadow-tertiary'])
  for (const name of [
    'card-shadow',
    'box-shadow-tertiary',
    'button-active-shadow',
    'input-shadow',
  ] as const) {
    for (const shadow of tokens[name].split(', '))
      expect(shadow).toMatch(/^(?:inset )?0 /)
  }
  expect(tokens['input-shadow']).not.toContain('inset')
  expect(tokens['button-active-shadow']).not.toContain('inset')
})
