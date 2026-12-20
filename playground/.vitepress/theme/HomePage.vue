<script setup lang="ts">
import { BookOpen, Layers } from '@lucide/vue'
import { provideSSRWidth } from '@vueuse/core'
import { withBase } from 'vitepress'
import { version } from '../../../package.json'
import HomeArtwork from './HomeArtwork.vue'
import HomeShowcase from './HomeShowcase.vue'

// 预渲染与首次挂载共用首页内容宽度，挂载后再按实际视口切换控件尺寸。
provideSSRWidth(1184)

const links = [
  {
    title: '开始使用',
    items: [
      ['快速开始', '/guide/installation'],
      ['组件总览', '/components/'],
      ['主题定制', '/guide/theme'],
    ],
  },
  {
    title: '开发指南',
    items: [
      ['API 参考', '/guide/api'],
      ['国际化', '/guide/i18n'],
      ['源码联调', '/guide/development'],
    ],
  },
  {
    title: '项目资源',
    items: [
      ['版本发布', 'https://github.com/zyycn/codex-proxy-ui/releases'],
      ['组件库源码', 'https://github.com/zyycn/codex-proxy-ui'],
      ['主仓库', 'https://github.com/zyycn/codex-proxy-rs'],
    ],
  },
] as const
</script>

<template>
  <main class="playground-home">
    <section class="hero vp-raw">
      <HomeArtwork />
      <div class="home-width hero-inner">
        <div class="intro">
          <h1>Codex Proxy <span class="ui-mark">UI</span></h1>
          <p>面向管理端与插件的 Vue 3 组件库</p>
          <div class="actions">
            <a :href="withBase('/guide/installation')" class="start">
              <BookOpen :size="18" aria-hidden="true" />
              快速开始
            </a>
            <a :href="withBase('/components/')" class="browse">
              <Layers :size="18" aria-hidden="true" />
              浏览组件
            </a>
          </div>
        </div>
      </div>
    </section>
    <HomeShowcase class="vp-raw" />
    <slot />
  </main>
  <footer class="links vp-raw">
    <div class="home-width">
      <div class="signature">
        <a class="brand" :href="withBase('/')">
          <img :src="withBase('/logo.svg')" width="34" height="34" alt="">
          Codex Proxy<span class="ui-mark">UI</span>
        </a>
        <span class="version">v{{ version }}</span>
      </div>
      <nav v-for="group in links" :key="group.title" :aria-label="group.title">
        <h3>{{ group.title }}</h3>
        <a v-for="[label, link] in group.items" :key="link" :href="withBase(link)">{{ label }}</a>
      </nav>
    </div>
  </footer>
</template>

<style>
.playground-landing .VPLocalNav {
  display: none;
}

.playground-home {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.home-width {
  width: min(1184px, 88%);
  margin-inline: auto;
}

.playground-home .section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 36px;
}

.playground-home .section-heading h2 {
  margin: 0;
  font-size: clamp(28px, 2.7vw, 42px);
  line-height: 1.25;
  font-weight: 700;
}

.playground-home .more {
  color: var(--vp-c-brand-1);
  font-size: 15px;
  font-weight: 600;
}

.playground-home .more:hover {
  color: var(--vp-c-brand-2);
}
</style>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  background: var(--vp-c-bg);
}

.hero-inner {
  position: relative;
  display: flex;
  align-items: center;
  min-height: clamp(382px, 39vw, 660px);
  padding-block: 24px clamp(102px, 9vw, 154px);
}

.intro h1 {
  display: inline-flex;
  align-items: flex-start;
  margin: 0;
  font-size: clamp(42px, 5.1vw, 76px);
  line-height: 1.12;
  font-weight: 740;
  letter-spacing: -0.035em;
}

.intro .ui-mark {
  margin: 0.32em 0 0 0.5em;
  font-size: 0.36em;
  transform: rotate(-7deg);
  box-shadow: 0 5px 12px -6px var(--z-color-primary);
}

.intro p {
  margin: 20px 0 0;
  color: var(--vp-c-text-2);
  font-size: clamp(18px, 1.55vw, 23px);
  line-height: 1.55;
}

.actions,
.actions a,
.brand {
  display: flex;
  align-items: center;
}

.signature {
  display: flex;
  align-items: center;
  gap: 12px;
}

.version {
  padding: 3px 8px;
  border-radius: 7px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.4;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}

.actions {
  gap: 14px;
  margin-top: 36px;
}

.actions a {
  gap: 10px;
  padding: 0 24px;
  min-height: 48px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 600;
  transition: background-color var(--z-motion-fast) var(--z-ease-standard);
}

.start {
  color: var(--z-button-primary-color);
  background: var(--z-button-primary-bg);
  box-shadow: 0 6px 16px -6px var(--z-color-primary);
}

.start:hover {
  background: var(--z-button-primary-hover-bg);
}

.browse {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}

.browse:hover {
  background: var(--z-color-bg-text-active);
}

.links {
  padding-block: clamp(36px, 4.5vw, 72px);
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.links .home-width {
  display: grid;
  grid-template-columns: minmax(264px, 1.7fr) repeat(3, 1fr);
  gap: 36px 20px;
  align-items: start;
}

.brand img {
  margin-right: 10px;
}

.brand {
  white-space: nowrap;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.links h3 {
  margin: 0 0 8px;
  line-height: 34px;
  font-weight: 650;
}

.links nav a {
  display: block;
  width: fit-content;
  padding-block: 7px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.55;
}

.links nav a:hover {
  color: var(--vp-c-brand-1);
}

@media (max-width: 760px) {
  .hero-inner {
    justify-content: center;
    padding-block: 36px clamp(250px, 70vw, 362px);
    text-align: center;
  }

  .intro h1 {
    font-size: clamp(36px, 10.8vw, 56px);
  }

  .intro p {
    margin-top: 12px;
    font-size: clamp(15px, 4.15vw, 19px);
  }

  .actions {
    justify-content: center;
    margin-top: 24px;
    gap: 10px;
  }

  .actions a {
    min-height: 44px;
    padding-inline: 16px;
    font-size: 14px;
  }

  .browse {
    background: var(--z-color-bg-text-hover);
  }

  .links .home-width {
    grid-template-columns: 1.3fr 1fr 1fr;
    gap: 28px 8px;
  }

  .signature {
    grid-column: 1 / -1;
  }

  .links nav a {
    font-size: 13px;
  }
}
</style>
