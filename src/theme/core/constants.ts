import type {
  ThemeColorId,
  ThemeColorPreset,
  ThemeColorPresetId,
  ThemeComponentOverrides,
  ThemeCustomization,
  ThemeMode,
  ThemePreset,
  ThemePresetColorName,
  ThemePresetId,
  ThemeScheme,
  ThemeSeedColors,
  ThemeSeedDimensions,
  ThemeTokenName,
} from '../types'
import { presetPrimaryColors } from '@ant-design/colors'
import en from '../../locale/lang/en'

export const defaultThemeMode: ThemeMode = 'system'
export const defaultThemeColorId: ThemeColorPresetId = 'relay-blue'
export const defaultThemePrimaryColor = '#5983F4'
export const defaultThemeCustomization: ThemeCustomization = {}
export const defaultThemePresetId: ThemePresetId = 'default'

export const themePresets: readonly ThemePreset[] = [
  { id: 'default', colorId: defaultThemeColorId, primaryColor: defaultThemePrimaryColor },
  { id: 'soft', colorId: defaultThemeColorId, primaryColor: defaultThemePrimaryColor },
]

export const BLACK = '#000000'
export const WHITE = '#FFFFFF'
export const LIGHT_FOREGROUND = WHITE
export const LIGHT_CONTAINER_BASE = WHITE
export const LIGHT_TEXT_BASE = '#0E1726'
export const DARK_CONTAINER_BASE = '#111A29'
export const DARK_TEXT_BASE = '#D8E2EE'

export const PRESET_SURFACE_BACKGROUNDS: Partial<Record<ThemeColorId, Record<ThemeScheme, string>>> = {
  'deep-teal': { light: '#F8F8F3', dark: '#202727' },
  'signal-violet': { light: '#FCF6F7', dark: '#29242A' },
  'graphite': { light: '#FBF5E8', dark: '#302421' },
}

const lightSeedColors = {
  colorSuccess: '#12B981',
  colorWarning: '#F59E0B',
  colorError: '#EF4444',
  colorInfo: defaultThemePrimaryColor,
  colorLink: defaultThemePrimaryColor,
  colorTextBase: LIGHT_TEXT_BASE,
  colorBgBase: LIGHT_CONTAINER_BASE,
} satisfies ThemeSeedColors

export const SEED_COLORS_BY_SCHEME = {
  light: lightSeedColors,
  dark: { ...lightSeedColors, colorTextBase: DARK_TEXT_BASE, colorBgBase: DARK_CONTAINER_BASE },
} satisfies Record<ThemeScheme, ThemeSeedColors>

export const THEME_SEED_COLOR_KEYS = Object.keys(lightSeedColors) as (keyof ThemeSeedColors)[]

export const PRESET_COLOR_SEEDS = {
  blue: presetPrimaryColors.blue,
  cyan: presetPrimaryColors.cyan,
  green: presetPrimaryColors.green,
  orange: presetPrimaryColors.orange,
  purple: presetPrimaryColors.purple,
  red: presetPrimaryColors.red,
} as const satisfies Record<ThemePresetColorName, string>

export const DEFAULT_SEED_DIMENSIONS = {
  fontSize: 13,
  sizeUnit: 4,
  sizeStep: 4,
  controlHeight: 38,
  borderRadius: 8,
  shadowStrength: 100,
} satisfies ThemeSeedDimensions

export const DEFAULT_COMPONENT_DIMENSIONS = {
  tableRowHeight: 60,
  cardBorderRadius: 18,
  modalBorderRadius: 18,
  notificationBorderRadius: 18,
  layoutSiderBorderRadius: 18,
} satisfies Required<ThemeComponentOverrides>

export const themeColorPresets: readonly ThemeColorPreset[] = [
  {
    id: 'relay-blue',
    ...en.theme['relay-blue'],
    seed: defaultThemePrimaryColor,
  },
  {
    id: 'deep-teal',
    ...en.theme['deep-teal'],
    seed: '#50605E',
  },
  {
    id: 'signal-violet',
    ...en.theme['signal-violet'],
    seed: '#D395A8',
  },
  {
    id: 'graphite',
    ...en.theme.graphite,
    seed: '#A34537',
  },
] as const

export const themeProfiles: Readonly<Record<ThemeColorPresetId, { preset: ThemePresetId, customization: ThemeCustomization }>> = {
  'relay-blue': { preset: 'default', customization: {} },
  'deep-teal': {
    preset: 'default',
    customization: {
      seed: { controlHeight: 36, borderRadius: 4, shadowStrength: 55 },
      component: {
        cardBorderRadius: 6,
        modalBorderRadius: 6,
        notificationBorderRadius: 6,
        tableRowHeight: 60,
      },
    },
  },
  'signal-violet': {
    preset: 'default',
    customization: {
      seed: { fontSize: 14, controlHeight: 42, borderRadius: 5 },
      component: {
        cardBorderRadius: 8,
        modalBorderRadius: 8,
        notificationBorderRadius: 8,
        tableRowHeight: 68,
      },
    },
  },
  'graphite': {
    preset: 'soft',
    customization: {
      seed: { controlHeight: 38, borderRadius: 6, shadowStrength: 80 },
      component: {
        cardBorderRadius: 12,
        modalBorderRadius: 12,
        notificationBorderRadius: 12,
        layoutSiderBorderRadius: 12,
        tableRowHeight: 54,
      },
    },
  },
}

/** 中继蓝浅色主题的稳定中性色阶；带色温主题会连续过渡到通用派生结果。 */
export const LIGHT_SURFACE_ANCHORS = {
  colorBgSpotlight: '#111827',
  colorFillSecondary: '#E9EEF5',
  colorFillTertiary: '#F1F5F9',
  colorFillQuaternary: '#F6F8FB',
  colorBorder: '#D8E0EA',
  colorBorderSecondary: '#E2E8F0',
  colorTextHeading: '#111827',
  colorTextSecondary: '#64748B',
  colorTextMuted: '#94A3B8',
} as const

/** 中继蓝暗色主题的视觉锚点；带色温主题会连续过渡到通用派生结果。 */
export const DARK_SURFACE_ANCHORS = {
  colorBgLayout: '#0B111C',
  colorBgMask: '#030712',
  colorBgSpotlight: '#050913',
} as const

/** 浅色阴影保持中性，不随主题文字色染色。 */
export const LIGHT_SHADOW_BASE = LIGHT_TEXT_BASE

export const EDITABLE_COLOR_TOKEN_NAMES = new Set<ThemeTokenName>([
  'brand-mark-bg',
  'switch-unchecked-bg',
  'input-tag-bg',
  'input-error-active-bg',
  'menu-item-hover-bg',
  'menu-item-selected-bg',
  'option-card-bg',
  'option-card-hover-bg',
  'option-card-selected-bg',
  'segmented-track-bg',
  'segmented-selected-bg',
  'input-bg',
  'input-hover-bg',
  'input-active-bg',
  'button-primary-color',
  'button-primary-bg',
  'button-primary-hover-bg',
  'button-primary-active-bg',
  'button-secondary-bg',
  'button-secondary-hover-bg',
  'button-secondary-active-bg',
  'icon-button-secondary-bg',
  'icon-button-secondary-hover-bg',
  'icon-button-secondary-active-bg',
  'card-bg',
  'modal-bg',
  'popover-header-bg',
  'table-header-bg',
  'table-row-bg',
  'table-row-stripe-bg',
  'table-row-hover-bg',
  'table-row-selected-bg',
  'table-row-selected-hover-bg',
  'progress-remaining-color',
  'pagination-active-bg',
  'pagination-active-color',
  'layout-sider-bg',
  'scrollbar-thumb-bg',
  'scrollbar-thumb-hover-bg',
])

export const EDITABLE_SHADOW_TOKEN_NAMES = new Set<ThemeTokenName>([
  'button-shadow',
  'button-active-shadow',
  'menu-item-selected-shadow',
  'segmented-selected-shadow',
  'modal-shadow',
  'popover-shadow',
  'input-shadow',
  'input-hover-shadow',
  'input-active-shadow',
  'input-error-active-shadow',
  'card-shadow',
  'layout-sider-shadow',
])

/** 只有控件填充允许透出宿主背景；容器与固定表格单元格保持实色。 */
export const ALPHA_COLOR_TOKEN_NAMES = new Set<string>([
  'input-tag-bg',
  'menu-item-hover-bg',
  'segmented-track-bg',
  'input-bg',
  'input-hover-bg',
  'input-active-bg',
  'button-secondary-bg',
  'button-secondary-hover-bg',
  'button-secondary-active-bg',
  'icon-button-secondary-bg',
  'icon-button-secondary-hover-bg',
  'icon-button-secondary-active-bg',
] satisfies ThemeTokenName[])
