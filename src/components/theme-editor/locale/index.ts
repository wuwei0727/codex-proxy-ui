import type { UiLocale } from '../../../locale'
import { computed } from 'vue'
import { useLocale } from '../../../locale/context'
import en from './en'
import zhHans from './zh-Hans'
import zhHant from './zh-Hant'

// 编辑器独立按需加载，其他组件的语言包不引入 Token 目录。
const messages = { en, 'zh-Hans': zhHans, 'zh-Hant': zhHant } satisfies Record<UiLocale['name'], typeof en>

export function useEditorLocale() {
  const locale = useLocale()
  return computed(() => messages[locale.value.name])
}
