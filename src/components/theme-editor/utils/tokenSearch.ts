import { getThemeVarName } from '../../../theme'

export function tokenSearch(query: string) {
  const prefix = getThemeVarName('')
  const value = query.trim()
  const keyword = normalize(value.startsWith(prefix)
    ? value.slice(prefix.length)
    : value)
  return (...fields: string[]) => !keyword || fields.some(field => normalize(field).includes(keyword))
}

function normalize(value: string) {
  return value.toLowerCase().replaceAll('-', '')
}
