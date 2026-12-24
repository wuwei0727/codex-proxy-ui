<script setup lang="ts">
import { ZIconButton, ZSegmented } from '@codex-proxy/ui'
import { BookOpen, Columns3, Pipette, RotateCcw, SlidersHorizontal, Tags, ToggleRight } from '@lucide/vue'
import { useMediaQuery } from '@vueuse/core'
import { withBase } from 'vitepress'
import { computed, shallowRef } from 'vue'
import ColorPickerDemo from '../../examples/ColorPickerDemo.vue'
import InputTagDragDemo from '../../examples/InputTagDragDemo.vue'
import SegmentedDemo from '../../examples/SegmentedDemo.vue'
import SliderDemo from '../../examples/SliderDemo.vue'
import SwitchTextDemo from '../../examples/SwitchTextDemo.vue'

const demos = [
  {
    value: 'input-tag',
    label: '标签输入',
    icon: Tags,
    name: 'ZInputTag',
    component: InputTagDragDemo,
  },
  {
    value: 'segmented',
    label: '分段选择',
    icon: Columns3,
    name: 'ZSegmented',
    component: SegmentedDemo,
  },
  {
    value: 'color-picker',
    label: '颜色选择',
    icon: Pipette,
    name: 'ZColorPicker',
    component: ColorPickerDemo,
  },
  {
    value: 'switch',
    label: '开关',
    icon: ToggleRight,
    name: 'ZSwitch',
    component: SwitchTextDemo,
  },
  {
    value: 'slider',
    label: '滑块',
    icon: SlidersHorizontal,
    name: 'ZSlider',
    component: SliderDemo,
  },
]
const compact = useMediaQuery('(max-width: 499px), (min-width: 880px) and (max-width: 1099px)')
const revision = shallowRef(0)
const selected = shallowRef('input-tag')
const current = computed(() => demos.find(demo => demo.value === selected.value)!)
</script>

<template>
  <section class="lab" aria-labelledby="lab-title">
    <div class="home-width">
      <header class="section-heading vp-raw">
        <h2 id="lab-title">
          组件体验
        </h2>
        <a class="more" :href="withBase('/components/')">
          全部组件
        </a>
      </header>
      <div class="workbench">
        <div class="preview vp-raw">
          <svg class="air" viewBox="0 0 560 460" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
            <circle cx="96" cy="104" r="52" fill="#ffe5a3" />
            <path d="M0 140Q35 83 83 127Q108 119 129 137L221 147H0ZM390 122L444 111Q461 89 488 100Q513 61 560 71V125Z" fill="var(--cloud)" />
            <path d="M-10 221C52 183 144 48 236 73C309 93 244 137 225 98C204 53 325 38 390 64" stroke="var(--trail)" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round" />
            <g transform="translate(380 28) rotate(-8 45 36)">
              <path d="M0 24L105 0 32 45Z" fill="#fff" />
              <path d="M32 45L105 0 34 70Z" fill="#4b7de0" />
              <path d="M34 70L52 53 44 45Z" fill="#2958ab" />
              <path d="M44 45L105 0 83 71Z" fill="#f3fbff" />
            </g>
            <path d="M0 293L82 302 185 277 297 327 443 264 572 296V460H0Z" fill="var(--ridge)" />
            <path d="M0 308L78 332 160 317 295 353 462 304 560 258V460H0Z" fill="var(--ridge)" />
            <path d="M0 352Q109 329 274 352T560 330V460H0Z" fill="var(--water)" />
            <path d="M0 385Q115 408 267 379T560 392V460H0Z" fill="var(--deep)" />
            <path d="M42 360L206 351 127 361ZM345 375L510 351 458 366ZM182 457L407 444 282 454Z" fill="var(--cloud)" />
            <path d="M49 247q1 10 11 12-10 1-11 12-2-11-11-12 9-2 11-12ZM494 274q2 16 15 17-13 2-15 16-2-14-15-16 13-1 15-17Z" fill="white" />
          </svg>
          <ZSegmented
            v-model="selected" :options="demos" class="dock" aria-label="体验组件"
            :display="compact ? 'icon' : 'label'" size="small"
          />
          <div class="sample">
            <header>
              <h3>{{ current.label }}</h3>
              <a :href="withBase(`/components/${current.value}`)" class="more" :aria-label="`${current.name} 文档`">
                <BookOpen :size="15" aria-hidden="true" />
                {{ current.name }}
              </a>
              <ZIconButton text size="small" aria-label="重置示例" @click="revision++">
                <RotateCcw />
              </ZIconButton>
            </header>
            <div class="control">
              <ClientOnly>
                <component :is="current.component" :key="revision" />
              </ClientOnly>
            </div>
          </div>
        </div>
        <div class="editor">
          <div class="filename vp-raw">
            <svg width="19" height="17" viewBox="0 0 24 21" aria-hidden="true">
              <path fill="#41b883" d="M0 0H5L12 12 19 0H24L12 21Z" />
              <path fill="#92a6c9" d="M5 0H9L12 5 15 0H19L12 12Z" />
            </svg>
            App.vue
          </div>
          <div :key="current.value" class="snippet vp-doc">
            <slot :name="current.value" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lab {
  padding-block: clamp(48px, 5vw, 84px);
  background: var(--vp-c-bg);
}

.workbench {
  --gutter: clamp(20px, 2vw, 32px);
  --cloud: #fffbf3;
  --trail: #6194e0;
  --ridge: #84aae791;
  --water: #98caff;
  --deep: #79aaf6;
  display: grid;
  grid-template-columns: minmax(0, 47fr) minmax(0, 53fr);
  overflow: hidden;
  isolation: isolate;
  border-radius: 26px;
  background: linear-gradient(180deg, #bee0ff, #fff4df 66%, var(--water) 76%, var(--deep));
}

:global(.dark .workbench) {
  --cloud: #355386;
  --trail: #a1c6ff;
  --ridge: #24396e99;
  --water: #284f91;
  --deep: #1b396d;
  background: linear-gradient(180deg, #1d376d, #896f89 66%, var(--water) 76%, var(--deep));
}

.preview {
  position: relative;
  display: grid;
  align-items: center;
  justify-items: center;
  grid-template-rows: 1fr auto;
  padding: var(--gutter);
  min-width: 0;
}

.air {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 103%;
  height: 100%;
  max-width: none;
  pointer-events: none;
}

.sample {
  grid-row: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: min(100%, 360px);
  min-width: 0;
  margin-block: 96px 58px;
  padding: 22px 24px 26px;
  border-radius: 20px;
  background: var(--vp-c-bg);
  box-shadow:
    0 15px 36px -14px #24488752,
    0 4px 10px -5px #28488e22;
}

.sample header,
.sample .more,
.filename {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sample header {
  margin-bottom: 16px;
}

.sample h3 {
  margin-right: auto;
  font-size: 17px;
  font-weight: 650;
}

.sample .more {
  font-size: 13px;
  gap: 6px;
}

.control {
  display: grid;
  align-items: center;
  min-height: 40px;
  min-width: 0;
}

.dock {
  width: min(100%, 460px);
  box-shadow: 0 6px 16px -6px #254c9c55;
  --z-segmented-track-bg: color-mix(in srgb, var(--vp-c-bg) 82%, var(--water));
}

.editor {
  position: relative;
  min-width: 0;
  margin: var(--gutter) var(--gutter) var(--gutter) 0;
  background: #141f36;
  color: #d5e0f9;
  box-shadow: 0 12px 28px -12px #162a5980;
  border-radius: 18px;
  overflow: hidden;
}

.filename {
  position: absolute;
  inset: 0 auto auto 0;
  padding: 18px 22px;
  font: 600 14px/20px var(--vp-font-family-mono);
}

.snippet {
  --vp-code-block-bg: transparent;
  --vp-code-copy-code-bg: transparent;
  --vp-code-copy-code-hover-bg: #293854;
}

.snippet.vp-doc :deep(div[class*='language-']) {
  margin: 0;
  padding-top: 56px;
  border-radius: 0;
}

.snippet.vp-doc :deep(.lang) {
  display: none;
}

.snippet.vp-doc :deep(button.copy) {
  top: 12px;
  width: 32px;
  height: 32px;
  border: 0;
  opacity: 1;
  border-radius: 9px;
  background-size: 16px;
}

.snippet.vp-doc :deep(pre) {
  height: 346px;
  overflow: auto;
  padding-block: 10px 20px;
  scrollbar-color: #3e5275 transparent;
}

.snippet.vp-doc :deep(pre code) {
  max-width: 100%;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 13px;
  line-height: 1.8;
  counter-reset: line;
  padding-inline: 54px 20px;
}

.snippet.vp-doc :deep(.vp-code span) {
  color: var(--shiki-dark, inherit);
}

.snippet :deep(.line)::before {
  position: absolute;
  left: 0;
  width: 34px;
  text-align: right;
  color: #8598b9;
  counter-increment: line;
  content: counter(line);
  user-select: none;
}

@media (max-width: 879px) {
  .workbench {
    grid-template-columns: minmax(0, 1fr);
    --gutter: 16px;
    background: var(--deep);
  }

  .preview {
    min-height: 332px;
    background: linear-gradient(180deg, #bee0ff, #fff4df 75%, var(--deep));
    isolation: isolate;
  }

  :global(.dark .workbench .preview) {
    background: linear-gradient(180deg, #1d376d, #896f89 75%, var(--deep));
  }

  .air {
    width: 100%;
  }

  .editor {
    margin: var(--gutter);
  }

  .sample {
    margin-block: 76px 38px;
  }

  .snippet.vp-doc :deep(pre) {
    height: 300px;
  }
}

@media (max-width: 540px) {
  .workbench {
    --gutter: 12px;
    margin-inline: -10px;
    border-radius: 20px;
  }

  .sample {
    padding: 14px 16px 18px;
  }

  .sample h3 {
    font-size: 15px;
  }

  .snippet.vp-doc :deep(pre code) {
    font-size: 12px;
    padding-inline: 40px 12px;
  }

  .snippet :deep(.line)::before {
    width: 28px;
  }
}
</style>
