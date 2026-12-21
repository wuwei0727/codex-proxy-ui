// 组件选择器与模板别名、主题变量前缀独立，指令和命令式服务也使用同一套命名。
declare const __CODEX_PROXY_UI_CLASS_PREFIX__: string

export const defaultClassPrefix = 'z'
const classPrefix = typeof __CODEX_PROXY_UI_CLASS_PREFIX__ === 'undefined'
  ? defaultClassPrefix
  : __CODEX_PROXY_UI_CLASS_PREFIX__

export function getClassName(block: string) {
  return `${classPrefix}-${block}`
}

export function useNamespace(block: string) {
  const base = getClassName(block)
  return {
    b: () => base,
    e: (element: string) => `${base}__${element}`,
    em: (element: string, modifier: string) => `${base}__${element}--${modifier}`,
    m: (modifier: string | undefined) => modifier && `${base}--${modifier}`,
    is: (state: string, active: boolean | undefined) => active && `is-${state}`,
  }
}
