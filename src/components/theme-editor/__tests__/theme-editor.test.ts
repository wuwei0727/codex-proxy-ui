import { expect, it, onTestFinished } from 'vitest'
import { effectScope, nextTick, shallowRef } from 'vue'
import { createTheme, getThemeVarName, themeProfiles } from '../../../theme'
import { createThemeEditorDraft, useThemeEditor } from '../composables/useThemeEditor'
import { tokenSearch } from '../utils/tokenSearch'

function setup() {
  const saved = shallowRef(createThemeEditorDraft())
  const draft = shallowRef(saved.value)
  const scope = effectScope()
  onTestFinished(() => scope.stop())
  const editor = scope.run(() => useThemeEditor(draft, saved))!
  return { editor, draft, saved }
}

it('keeps preview, export options and the saved configuration independent', () => {
  const { editor, saved } = setup()
  editor.setMode('dark')
  editor.setPrimaryColor('#ac4b6d')
  editor.setTokenOverride('input-bg', '#11223344')
  expect(saved.value).toEqual(createThemeEditorDraft())
  expect(editor.modificationCount.value).toBe(3)
  expect(editor.themeOptions.value).toMatchObject({ scheme: 'dark', primaryColor: '#AC4B6D', colorId: 'custom' })
  expect(createTheme(editor.themeOptions.value)).toEqual(editor.resolvedPreview.value)
  expect(editor.previewStyle.value[getThemeVarName('input-bg')]).toBe('#11223344')
  editor.resetDraft()
  expect(editor.dirty.value).toBe(false)
  expect(editor.themeOptions.value).not.toHaveProperty('primaryColor')
})

it('applies preset dimensions while preserving manual edits, material, and mode', () => {
  const { editor, draft } = setup()
  editor.selectMaterial('soft')
  editor.setMode('light')
  editor.applyProfile('deep-teal')
  editor.setSeedNumber('controlHeight', 49)
  editor.setComponentNumber('cardBorderRadius', 19, 'card-border-radius')
  editor.applyProfile('signal-violet')
  expect(draft.value).toMatchObject({
    mode: 'light',
    preset: 'soft',
    customization: {
      seed: { controlHeight: 49, fontSize: 14 },
      component: { cardBorderRadius: 19, tableRowHeight: 68 },
    },
  })
  editor.resetSeed('controlHeight')
  editor.resetComponentNumber('cardBorderRadius')
  expect(draft.value.customization).toEqual(themeProfiles['signal-violet'].customization)
})

it('uses external changes as a new baseline and preserves unsaved edits', async () => {
  const { editor, saved, draft } = setup()
  saved.value = { ...saved.value, mode: 'dark' }
  await nextTick()
  expect(draft.value).toEqual(saved.value)
  editor.setSeedNumber('fontSize', 16)
  saved.value = { ...saved.value, mode: 'light' }
  await nextTick()
  expect(draft.value.mode).toBe('dark')
  expect(editor.modificationCount.value).toBe(2)
  editor.resetDraft()
  expect(draft.value).toEqual(saved.value)
  editor.restoreDefaults()
  expect(draft.value).toEqual(createThemeEditorDraft())
  expect(editor.dirty.value).toBe(true)
  saved.value = draft.value
  await nextTick()
  expect(editor.dirty.value).toBe(false)
})

it('matches translated labels, seed names and CSS custom properties', () => {
  expect(tokenSearch('卡片')('卡片圆角')).toBe(true)
  expect(tokenSearch('controlHeight')('control-height')).toBe(true)
  expect(tokenSearch(getThemeVarName('card-border-radius'))('cardBorderRadius')).toBe(true)
  expect(tokenSearch('card')('input-bg')).toBe(false)
})
