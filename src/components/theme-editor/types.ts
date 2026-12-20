import type { ThemeColorId, ThemeCustomization, ThemeMode, ThemePresetId } from '../../theme'

export type ThemeEditorGlobalCategory = 'color' | 'size' | 'style'
export type ThemeEditorPreview = 'page' | 'components'
export type ThemeEditorComponent
  = 'action'
    | 'form'
    | 'surface'
    | 'data'
    | 'navigation'
    | 'layout'

export interface ThemeEditorDraft {
  preset: ThemePresetId
  mode: ThemeMode
  color: ThemeColorId
  customColor: string
  customization: ThemeCustomization
}
