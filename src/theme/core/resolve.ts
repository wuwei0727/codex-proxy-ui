import type {
  Theme,
  ThemeColorId,
  ThemeColorPreset,
  ThemeColorPresetId,
  ThemeCustomization,
  ThemeMap,
  ThemeMode,
  ThemeOptions,
  ThemeScheme,
  ThemeSeedOverrides,
  ThemeSeedTokens,
  ThemeTokens,
} from '../types'
import { pick } from 'es-toolkit'
import { normalizeHexColor } from '../../shared/utils/color'
import {
  deriveLightThemeFillMap,
  deriveSoftBackground,
  deriveThemeAliasMap,
  deriveThemeDataMap,
  deriveThemeLinkMap,
  deriveThemePresetColorMap,
  deriveThemePrimaryMap,
  deriveThemeSemanticMap,
  deriveThemeSurfaceMap,
  deriveThemeTextBackgrounds,
  ensureThemeSurfaceContrast,
} from '../derive/colors'
import {
  deriveThemeComponentMap,
  deriveThemeDimensionMap,
  deriveThemeShadowMap,
} from '../derive/components'
import { withAlpha } from './color'
import {
  DEFAULT_SEED_DIMENSIONS,
  defaultThemeCustomization,
  defaultThemePresetId,
  defaultThemePrimaryColor,
  PRESET_SURFACE_BACKGROUNDS,
  SEED_COLORS_BY_SCHEME,
  THEME_SEED_COLOR_KEYS,
  themeColorPresets,
  themePresets,
  themeProfiles,
} from './constants'
import { normalizeThemeCustomization } from './normalize'
import { createThemeTokens } from './tokens'

export function resolveThemeScheme(mode: ThemeMode, prefersDark: boolean): ThemeScheme {
  if (mode === 'system')
    return prefersDark ? 'dark' : 'light'
  return mode
}

export function resolveThemeSeed(colorId: ThemeColorId, customColor: string): string {
  if (colorId === 'custom')
    return normalizeHexColor(customColor) ?? defaultThemePrimaryColor
  return themeColorPreset(colorId).seed
}

function resolveThemeInputs({
  scheme = 'light',
  preset = defaultThemePresetId,
  colorId,
  primaryColor,
  customization = defaultThemeCustomization,
}: ThemeOptions) {
  const selectedPreset = themePresets.find(item => item.id === preset) ?? themePresets[0]!
  const resolvedColorId = colorId ?? selectedPreset.colorId
  const seed = resolveThemeSeed(resolvedColorId, primaryColor ?? selectedPreset.primaryColor)
  const normalizedCustomization = normalizeThemeCustomization(customization)
  const seedTokens: ThemeSeedTokens = {
    colorPrimary: seed,
    ...SEED_COLORS_BY_SCHEME[scheme],
    ...DEFAULT_SEED_DIMENSIONS,
    ...normalizedCustomization.seed,
  }
  return {
    scheme,
    seed,
    seedTokens,
    preset: selectedPreset.id,
    colorId: resolvedColorId,
    customization: normalizedCustomization,
  }
}

/** 保留预设未指定的颜色；未编辑的默认值继续跟随明暗模式 */
export function resolveThemeProfile(colorId: ThemeColorPresetId, currentSeed: ThemeSeedOverrides = {}) {
  const { preset, customization } = themeProfiles[colorId]
  return {
    preset,
    customization: normalizeThemeCustomization({
      ...customization,
      seed: {
        ...pick(currentSeed, THEME_SEED_COLOR_KEYS),
        ...customization.seed,
      },
    }),
  }
}

export function createThemeSeedTokens(options: ThemeOptions = {}): ThemeSeedTokens {
  return resolveThemeInputs(options).seedTokens
}

export function createTheme(options: ThemeOptions = {}): Theme {
  const { customization, ...theme } = resolveThemeInputs(options)
  const themeMap = deriveThemeMap(theme, customization)
  const tokensWithOverrides: ThemeTokens = {
    ...createThemeTokens(themeMap),
    ...customization.tokenOverrides,
  }

  return {
    ...theme,
    tokens: tokensWithOverrides,
  }
}

export function themeColorPreset(id: ThemeColorPresetId): ThemeColorPreset {
  return themeColorPresets.find(preset => preset.id === id) ?? themeColorPresets[0]!
}

function deriveThemeMap(
  { scheme: name, seed, seedTokens, colorId, preset }: Omit<Theme, 'tokens'>,
  customization: ThemeCustomization,
): ThemeMap {
  // 预设底色只参与表面派生，显式设置的背景优先，编辑器与持久化的 Seed 保持不变
  const background = customization.seed?.colorBgBase
    ?? PRESET_SURFACE_BACKGROUNDS[colorId]?.[name]
    ?? (preset === 'soft'
      ? deriveSoftBackground(name, seed)
      : seedTokens.colorBgBase)
  const fills = name === 'light'
    ? deriveLightThemeFillMap(background, seedTokens.colorTextBase)
    : null
  const baseSurfaces = deriveThemeSurfaceMap(name, background, seedTokens.colorTextBase, preset)
  const primary = deriveThemePrimaryMap(seed, name, baseSurfaces, preset)
  // 沿用容器上原有的色阶与混合比例，换到斑马纹或面板时由实际底色参与合成。
  const controlFills = {
    ...(fills ?? {
      controlBg: withAlpha(baseSurfaces.colorFillSecondary, 0.375),
      controlHoverBg: withAlpha(baseSurfaces.colorFillSecondary, 0.69),
      controlActiveBg: withAlpha(baseSurfaces.colorFillSecondary, 0.90),
    }),
    controlItemBg: withAlpha(seedTokens.colorTextBase, 0.06),
  }
  const textBackgrounds = deriveThemeTextBackgrounds(baseSurfaces, fills, primary, controlFills, preset)
  const surfaces = ensureThemeSurfaceContrast(baseSurfaces, textBackgrounds)
  const aliases = deriveThemeAliasMap(surfaces)
  const link = deriveThemeLinkMap(seedTokens.colorLink, name, surfaces.colorBgContainer)
  const semantics = deriveThemeSemanticMap(name, surfaces, seedTokens, textBackgrounds)

  const shadows = deriveThemeShadowMap(name, seedTokens.shadowStrength, preset, background)
  return {
    surfaces,
    aliases,
    primary,
    link,
    semantics,
    presetColors: deriveThemePresetColorMap(name, surfaces.colorBgContainer, seedTokens),
    data: deriveThemeDataMap(aliases, semantics),
    shadows,
    components: deriveThemeComponentMap(
      surfaces,
      fills,
      primary,
      semantics.error,
      seedTokens.shadowStrength,
      preset,
      controlFills,
      shadows,
      customization.tokenOverrides,
    ),
    dimensions: deriveThemeDimensionMap(seedTokens, customization.component, preset),
  }
}
