import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
  ],
  test: {
    attachmentsDir: './artifacts/attachments',
    setupFiles: ['./tests/setup.ts'],
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'happy-dom',
          include: ['src/**/__tests__/*.test.ts', 'tests/*.test.ts'],
          exclude: ['**/*.browser.test.ts'],
        },
      },
      {
        extends: true,
        optimizeDeps: {
          include: [
            '@rc-component/async-validator',
            'dayjs/locale/ja.js',
            'dayjs/locale/zh-cn.js',
            'dayjs/locale/zh-tw.js',
            'dayjs/plugin/advancedFormat.js',
            'dayjs/plugin/customParseFormat.js',
            'dayjs/plugin/localeData.js',
            'dayjs/plugin/quarterOfYear.js',
            'dayjs/plugin/weekOfYear.js',
            'dayjs/plugin/weekYear.js',
            'es-toolkit/compat',
            'sortablejs',
          ],
        },
        test: {
          name: 'browser',
          include: ['src/**/__tests__/*.browser.test.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [
              { browser: 'chromium' },
            ],
            screenshotDirectory: './artifacts/screenshots',
          },
        },
      },
    ],
  },
})
