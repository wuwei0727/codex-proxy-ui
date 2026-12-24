import type { Ref } from 'vue'
import type {
  ThemeColorPresetId,
  ThemeComponentOverrides,
  ThemeCustomization,
  ThemeMode,
  ThemePresetId,
  ThemeSeedColors,
  ThemeSeedDimensions,
  ThemeSeedOverrides,
  ThemeTokenName,
} from '../../../theme'
import type { ThemeEditorComponent, ThemeEditorDraft, ThemeEditorGlobalCategory, ThemeEditorPreview } from '../types'
import { usePreferredDark } from '@vueuse/core'
import { omitBy } from 'es-toolkit'
import { computed, shallowRef, watch } from 'vue'
import { normalizeHexColor } from '../../../shared/utils/color'
import {
  createTheme,
  createThemeSeedTokens,
  createThemeVars,
  defaultThemeColorId,
  defaultThemeMode,
  defaultThemePresetId,
  defaultThemePrimaryColor,
  normalizeThemeCustomization,
  resolveThemeScheme,
  themeProfiles,
} from '../../../theme'

type ThemeEditorScope = 'global' | 'component'

type ComponentNumberKey = keyof ThemeComponentOverrides

export function createThemeEditorDraft(): ThemeEditorDraft {
  return {
    preset: defaultThemePresetId,
    mode: defaultThemeMode,
    color: defaultThemeColorId,
    customColor: defaultThemePrimaryColor,
    customization: {},
  }
}

export function useThemeEditor(draft: Ref<ThemeEditorDraft>, saved: Readonly<Ref<ThemeEditorDraft>>) {
  const preferredDark = usePreferredDark()
  const scope = shallowRef<ThemeEditorScope>('global')
  const globalCategory = shallowRef<ThemeEditorGlobalCategory>('color')
  const preview = shallowRef<ThemeEditorPreview>('page')
  const previewTheme = computed(() => resolveThemeScheme(draft.value.mode, preferredDark.value))
  const component = shallowRef<ThemeEditorComponent>('action')
  const query = shallowRef('')

  const themeOptions = computed(() => ({
    scheme: previewTheme.value,
    preset: draft.value.preset,
    colorId: draft.value.color,
    ...(draft.value.color === 'custom' && { primaryColor: draft.value.customColor }),
    customization: draft.value.customization,
  }))
  const resolvedPreview = computed(() => createTheme(themeOptions.value))

  // 单项恢复保留当前预设的尺寸，组件样式继续跟随用户设置的全局颜色和阴影强度。
  const profile = computed<ThemeCustomization>(() =>
    draft.value.color === 'custom'
      ? {}
      : themeProfiles[draft.value.color].customization,
  )
  const defaultSeed = computed(() => createThemeSeedTokens({
    ...themeOptions.value,
    customization: profile.value,
  }))
  const defaultTokens = computed(() => createTheme({
    ...themeOptions.value,
    customization: { seed: draft.value.customization.seed, component: profile.value.component },
  }).tokens)
  const previewStyle = computed<Record<string, string>>(() => ({
    ...createThemeVars(resolvedPreview.value.tokens),
    colorScheme: previewTheme.value,
  }))
  const modificationCount = computed(() => countDraftChanges(saved.value, draft.value))
  const dirty = computed(() => modificationCount.value > 0)

  // 外部切换主题时只同步未修改的草稿。撤销始终回到最新的已保存配置。
  watch(saved, (_, previous) => {
    if (countDraftChanges(previous, draft.value) === 0)
      resetDraft()
  })

  function selectMaterial(preset: ThemePresetId) {
    draft.value = { ...draft.value, preset }
  }

  function applyProfile(color: ThemeColorPresetId) {
    const { color: current, customization } = draft.value
    if (color === current)
      return

    // 预设尺寸与手动值存放在一起，只替换仍等于原预设的值。
    const original = profile.value
    const next = themeProfiles[color].customization
    const seed = omitBy(customization.seed ?? {}, (value, key) => value === original.seed?.[key])
    const component = omitBy(customization.component ?? {}, (value, key) => value === original.component?.[key])
    draft.value = {
      ...draft.value,
      color,
      customColor: defaultThemePrimaryColor,
      customization: normalizeThemeCustomization({
        seed: {
          ...next.seed,
          ...seed,
        },
        component: {
          ...next.component,
          ...component,
        },
        tokenOverrides: customization.tokenOverrides,
      }),
    }
  }

  function resetPrimaryColor() {
    draft.value = { ...draft.value, color: defaultThemeColorId, customColor: defaultThemePrimaryColor }
  }

  function setPrimaryColor(color: string) {
    const normalized = normalizeHexColor(color)
    if (!normalized)
      return
    draft.value = {
      ...draft.value,
      color: 'custom',
      customColor: normalized,
    }
  }

  function setMode(mode: ThemeMode) {
    draft.value = { ...draft.value, mode }
  }

  function setSeedColor(key: keyof ThemeSeedColors, color: string) {
    const normalized = normalizeHexColor(color)
    if (!normalized)
      return
    if (normalized === defaultSeed.value[key])
      return resetSeed(key)
    updateSeed({ [key]: normalized })
  }

  function setSeedNumber(key: keyof ThemeSeedDimensions, value: number) {
    if (!Number.isFinite(value))
      return
    if (value === defaultSeed.value[key])
      return resetSeed(key)
    updateSeed({ [key]: value })
  }

  function resetSeed(key: keyof ThemeSeedOverrides) {
    updateSeed({ [key]: profile.value.seed?.[key] })
  }

  function setComponentNumber(key: ComponentNumberKey, value: number, name: ThemeTokenName) {
    if (!Number.isFinite(value))
      return
    if (value === Number.parseFloat(defaultTokens.value[name]))
      return resetComponentNumber(key)
    updateComponentNumber(key, value)
  }

  function resetComponentNumber(key: ComponentNumberKey) {
    updateComponentNumber(key, profile.value.component?.[key])
  }

  function updateComponentNumber(key: ComponentNumberKey, value: number | undefined) {
    setCustomization({
      ...draft.value.customization,
      component: {
        ...(draft.value.customization.component ?? {}),
        [key]: value,
      },
    })
  }

  function setTokenOverride(name: ThemeTokenName, value: string) {
    if (value.trim() === defaultTokens.value[name])
      return resetTokenOverride(name)
    setCustomization({
      ...draft.value.customization,
      tokenOverrides: {
        ...(draft.value.customization.tokenOverrides ?? {}),
        [name]: value,
      },
    })
  }

  function resetTokenOverride(name: ThemeTokenName) {
    const tokenOverrides = {
      ...(draft.value.customization.tokenOverrides ?? {}),
    }
    delete tokenOverrides[name]
    setCustomization({
      ...draft.value.customization,
      tokenOverrides: Object.keys(tokenOverrides).length > 0
        ? tokenOverrides
        : undefined,
    })
  }

  function resetDraft() {
    draft.value = {
      ...saved.value,
      customization: normalizeThemeCustomization(saved.value.customization),
    }
  }

  function restoreDefaults() {
    draft.value = createThemeEditorDraft()
  }

  function updateSeed(patch: Partial<ThemeSeedOverrides>) {
    setCustomization({
      ...draft.value.customization,
      seed: {
        ...(draft.value.customization.seed ?? {}),
        ...patch,
      },
    })
  }

  function setCustomization(customization: ThemeCustomization) {
    draft.value = {
      ...draft.value,
      customization: normalizeThemeCustomization(customization),
    }
  }

  return {
    scope,
    globalCategory,
    preview,
    previewTheme,
    themeOptions,
    component,
    query,
    resolvedPreview,
    defaultSeed,
    defaultTokens,
    previewStyle,
    modificationCount,
    dirty,
    selectMaterial,
    applyProfile,
    resetPrimaryColor,
    setPrimaryColor,
    setMode,
    setSeedColor,
    setSeedNumber,
    resetSeed,
    setComponentNumber,
    resetComponentNumber,
    setTokenOverride,
    resetTokenOverride,
    resetDraft,
    restoreDefaults,
  }
}

function countDraftChanges(saved: ThemeEditorDraft, draft: ThemeEditorDraft) {
  let count = 0
  if (saved.preset !== draft.preset)
    count += 1
  if (saved.mode !== draft.mode)
    count += 1
  if (saved.color !== draft.color || saved.customColor !== draft.customColor)
    count += 1

  const savedSeed = saved.customization.seed ?? {}
  const draftSeed = draft.customization.seed ?? {}
  for (const key of new Set([
    ...Object.keys(savedSeed),
    ...Object.keys(draftSeed),
  ])) {
    if (savedSeed[key as keyof ThemeSeedOverrides] !== draftSeed[key as keyof ThemeSeedOverrides])
      count += 1
  }

  const savedTokens = saved.customization.tokenOverrides ?? {}
  const draftTokens = draft.customization.tokenOverrides ?? {}
  for (const key of new Set([
    ...Object.keys(savedTokens),
    ...Object.keys(draftTokens),
  ])) {
    if (savedTokens[key as ThemeTokenName] !== draftTokens[key as ThemeTokenName])
      count += 1
  }

  const savedComponent = saved.customization.component ?? {}
  const draftComponent = draft.customization.component ?? {}
  for (const key of new Set([
    ...Object.keys(savedComponent),
    ...Object.keys(draftComponent),
  ])) {
    if (
      savedComponent[key as keyof ThemeComponentOverrides]
      !== draftComponent[key as keyof ThemeComponentOverrides]
    ) {
      count += 1
    }
  }
  return count
}
