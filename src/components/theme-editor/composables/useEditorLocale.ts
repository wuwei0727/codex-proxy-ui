import type { UiLocale } from '../../../locale/types'
import { computed } from 'vue'
import { useLocale } from '../../../locale/context'
import en from '../../../locale/theme-editor/en'
import ja from '../../../locale/theme-editor/ja'
import zhHans from '../../../locale/theme-editor/zh-Hans'
import zhHant from '../../../locale/theme-editor/zh-Hant'

// 编辑器独立按需加载，其他组件的语言包不引入 Token 目录。
const messages = {
  en,
  ja,
  'zh-Hans': zhHans,
  'zh-Hant': zhHant,
} satisfies Record<UiLocale['name'], typeof en>

export function useEditorLocale() {
  const locale = useLocale()
  return computed(() => messages[locale.value.name])
}
