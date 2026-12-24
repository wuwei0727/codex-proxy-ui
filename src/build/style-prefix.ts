import type { CSSOptions } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { kebabCase } from 'es-toolkit'
import loadPostcssConfig from 'postcss-load-config'
import { normalizePath, searchForWorkspaceRoot } from 'vite'
import { defaultClassPrefix } from '../shared/composables/useNamespace'
import { defaultThemePrefix } from '../theme/namespace'
import { componentEntries } from './component-entries'

type PostcssConfig = Exclude<CSSOptions['postcss'], string | undefined>

// 公开组件来自入口映射，另补指令、命令式服务和内部共享节点。
function createSelectorTransform(prefix: string) {
  const blocks = new Set([
    ...Array.from(componentEntries.keys(), name => kebabCase(name)),
    'loading',
    'message',
    'notification',
    'field',
    'option',
    'time-column',
    'tag-overflow',
    'progress-striped',
    'progress-flow',
  ])
  // 只识别 BEM 的块名，保留元素、修饰符、Vue 过渡名和 Tailwind 工具类。
  return (selector: string) => selector.replace(/(?<!\\)\.z-([\w-]+)/g, (match, name: string) => {
    // z-scrollbar 同时是原生滚动条工具类，组件规则以 --custom 和 __ 开头。
    const block = name.split(/__|--/, 1)[0]!
    return name !== 'scrollbar' && blocks.has(block)
      ? `.${prefix}-${name}`
      : match
  })
}

export async function prefixStyles(
  { classPrefix, themePrefix, source: uiSource }: { classPrefix: string, themePrefix: string, source?: URL },
  root: string,
  existing: CSSOptions['postcss'],
): Promise<PostcssConfig> {
  const source = `--${defaultThemePrefix}-`
  const target = `--${themePrefix}-`
  const uiRoot = normalizePath(uiSource
    ? resolve(fileURLToPath(uiSource), 'src')
    : resolve(import.meta.dirname, '..'))
  const rename = classPrefix === defaultClassPrefix
    ? undefined
    : createSelectorTransform(classPrefix)
  const plugin: NonNullable<PostcssConfig['plugins']>[number] = {
    postcssPlugin: 'codex-proxy-ui-style-prefix',
    OnceExit(styles) {
      if (rename) {
        styles.walkRules((rule) => {
          const file = rule.source?.input.file
          if (file && normalizePath(file).startsWith(`${uiRoot}/`) && rule.selector.includes('.z-'))
            rule.selector = rename(rule.selector)
        })
      }
      if (themePrefix === defaultThemePrefix)
        return
      styles.walkDecls((declaration) => {
        if (declaration.prop.startsWith(source))
          declaration.prop = declaration.prop.replace(source, target)
        declaration.value = declaration.value.replaceAll(source, target)
      })
      styles.walkAtRules((rule) => {
        rule.params = rule.params.replaceAll(source, target)
      })
    },
  }

  // Vite 会合并内联插件数组；外部配置由同一配置加载器读取，避免覆盖消费方插件
  if (typeof existing === 'object') {
    return {
      plugins: [plugin],
    }
  }

  const searchPath = typeof existing === 'string'
    ? resolve(root, existing)
    : root
  try {
    const loaded = await loadPostcssConfig({}, searchPath, {
      stopDir: searchForWorkspaceRoot(root),
    })
    return {
      ...loaded.options,
      plugins: [...loaded.plugins, plugin],
    }
  }
  catch (error) {
    if (error instanceof Error && error.message.startsWith('No PostCSS Config found in:')) {
      return {
        plugins: [plugin],
      }
    }
    throw error
  }
}
