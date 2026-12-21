# 源码联调

修改组件后，可以直接在 Playground 或自己的项目中查看效果

## 启动 Playground

在组件库根目录执行以下命令

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地 Playground](http://127.0.0.1:5176/)。修改组件或文档后，页面会自动更新

## 在其他应用中联调

保留项目中已安装的组件库，在项目的 `vite.config.ts` 中指定本地源码路径。下面的示例假设两个仓库位于同一目录

```ts
import CodexProxyUI from '@codex-proxy/ui/vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [
    vue(),
    tailwindcss(),
    CodexProxyUI({
      source: mode === 'source'
        ? new URL('../codex-proxy-ui/', import.meta.url)
        : undefined,
    }),
  ],
}))
```

先在组件库中安装依赖，再在应用中运行 `vite --mode source`。此时 Vite 从本地仓库加载组件、主题和样式，Vue 与图标库沿用应用中的实例

源码模式需要 Tailwind CSS 4，请按[样式说明](./installation.md#样式边界)配置。使用已安装的组件库时，直接引入 `styles.css` 即可

如果 VS Code 在 `@apply` 处提示 `Unknown at rule`，安装 Tailwind CSS IntelliSense 扩展，将组件样式文件的语言模式切换为 Tailwind CSS。单独打开组件库时，可以在工作区设置中为 `files.associations` 添加 `"**/src/**/*.css": "tailwindcss"`。在应用仓库中联调时，将匹配范围限定到组件库的源码目录

## 检查源码类型

默认使用已安装版本的类型声明。要检查本地源码，请单独配置 `tsconfig`，在 `paths` 中将组件库的导入路径指向本地源码，并将 `vue` 指向应用的 `./node_modules/vue`

## 生产构建

在组件库根目录运行构建命令，生成 ESM 文件与 TypeScript 类型声明

```bash
pnpm build
```

应用默认使用已安装的版本。如果需要验证本地源码，请在应用中运行 `vite build --mode source`，并为构建结果指定单独的输出目录
