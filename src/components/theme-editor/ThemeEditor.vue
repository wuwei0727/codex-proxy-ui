<script setup lang="ts">
import type { Theme, ThemeOptions } from '../../theme'
import type { ThemeEditorDraft, ThemeEditorPreview } from './types'
import { Eye, Pencil, RotateCcw, Search, Undo2 } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, shallowRef, toRef } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import Button from '../button/Button.vue'
import Card from '../card/Card.vue'
import Input from '../input/Input.vue'
import PageHeader from '../page-header/PageHeader.vue'
import Scrollbar from '../scrollbar/Scrollbar.vue'
import Segmented from '../segmented/Segmented.vue'
import ThemeComponentTokenPanel from './components/ThemeComponentTokenPanel.vue'
import ThemeGlobalTokenPanel from './components/ThemeGlobalTokenPanel.vue'
import ThemePreviewCanvas from './components/ThemePreviewCanvas.vue'
import { useEditorLocale } from './composables/useEditorLocale'
import { useThemeEditor } from './composables/useThemeEditor'

const props = withDefaults(defineProps<{
  title?: string
  description?: string
  baseline: ThemeEditorDraft
  boardWidth?: number
  boardHeight?: number
  stylesRevision?: number
}>(), {
  boardWidth: 1600,
  boardHeight: 1808,
  stylesRevision: 0,
})
defineSlots<{
  status?: (scope: { dirty: boolean, count: number }) => unknown
  actions?: (scope: { dirty: boolean, options: ThemeOptions }) => unknown
  preview: (scope: { scene: ThemeEditorPreview, theme: Theme, variables: Record<string, string>, options: ThemeOptions }) => unknown
}>()
const draft = defineModel<ThemeEditorDraft>({ required: true })
const ns = useNamespace('theme-editor')
const messages = useEditorLocale()
const mobilePreviewOpen = shallowRef(false)

const {
  scope,
  globalCategory,
  preview,
  previewTheme,
  themeOptions,
  component,
  query,
  resolvedPreview,
  defaultSeed,
  defaultTokens,
  previewStyle,
  modificationCount,
  dirty,
  selectMaterial,
  applyProfile,
  resetPrimaryColor,
  setPrimaryColor,
  setMode,
  setSeedColor,
  setSeedNumber,
  resetSeed,
  setComponentNumber,
  resetComponentNumber,
  setTokenOverride,
  resetTokenOverride,
  resetDraft,
  restoreDefaults,
} = useThemeEditor(draft, toRef(props, 'baseline'))

const scopeOptions = computed(() => ([
  {
    label: messages.value.global,
    value: 'global',
  },
  {
    label: messages.value.components,
    value: 'component',
  },
]))

const previewReady = shallowRef(false)
let paintFrame = 0

// 先绘制画布和控件，再挂载预览；缓存命中时也不阻塞外框首帧
onMounted(() => {
  paintFrame = requestAnimationFrame(() => {
    paintFrame = requestAnimationFrame(() => {
      previewReady.value = true
    })
  })
})
onBeforeUnmount(() => cancelAnimationFrame(paintFrame))

const previewOptions = computed(() => ([
  {
    label: messages.value.homeArtboard,
    value: 'page',
  },
  {
    label: messages.value.componentOverview,
    value: 'components',
  },
]))
</script>

<template>
  <div :class="[ns.b(), ns.is('dirty', dirty)]" class="@container flex min-h-125 min-w-0 w-full flex-col leading-normal">
    <PageHeader :class="ns.e('header')" :title="title ?? messages.themeEditor">
      <template v-if="description || $slots.status" #description>
        <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span v-if="description">{{ description }}</span>
          <span
            v-if="$slots.status"
            class="inline-flex items-center gap-1.5 text-z-sm font-heavy"
            :class="[ns.e('status'), dirty ? 'text-z-primary-text' : 'text-z-text-tertiary']"
          >
            <span class="size-1.5 rounded-full bg-current" />
            <slot name="status" :dirty="dirty" :count="modificationCount" />
          </span>
        </span>
      </template>

      <template #actions>
        <div class="flex max-w-[100cqw] flex-wrap items-center justify-end gap-2 @max-[400px]:gap-1 @max-[400px]:[&>button]:px-2" :class="ns.e('actions')">
          <Button size="small" class="@min-[760px]:hidden" @click="mobilePreviewOpen = !mobilePreviewOpen">
            <template #icon>
              <Pencil v-if="mobilePreviewOpen" class="size-3.5" />
              <Eye v-else class="size-3.5" />
            </template>
            {{ mobilePreviewOpen ? messages.editPanel : messages.open }}
          </Button>
          <Button size="small" text :aria-label="messages.undoDraft" :disabled="!dirty" @click="resetDraft">
            <template #icon>
              <Undo2 class="size-3.5" />
            </template>
            <span class="@max-[340px]:sr-only">{{ messages.undoDraft }}</span>
          </Button>
          <Button size="small" @click="restoreDefaults">
            <template #icon>
              <RotateCcw class="size-3.5" />
            </template>
            {{ messages.restoreDefault }}
          </Button>
          <slot name="actions" :dirty="dirty" :options="themeOptions" />
        </div>
      </template>
    </PageHeader>

    <section
      :class="ns.e('body')"
      class="isolate mt-5 flex min-h-0 flex-1 flex-col"
      :aria-label="messages.themeEditor"
    >
      <div
        class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3 @min-[760px]:grid-cols-[370px_minmax(0,1fr)]"
      >
        <Card
          as="aside"
          padding="none"
          class="h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-3 py-3 @min-[760px]:grid"
          :class="[ns.e('panel'), mobilePreviewOpen ? 'hidden' : 'grid']"
          :aria-label="messages.themeTokenEditingPanel"
        >
          <div class="grid gap-3 px-3">
            <Segmented
              v-model="scope"
              :class="ns.e('scope')"
              class="w-full"
              :aria-label="messages.themeEditingLevel"
              :options="scopeOptions"
            />
            <Input
              v-model="query"
              :class="ns.e('search')"
              clearable
              :aria-label="messages.searchToken"
              :placeholder="messages.searchPlaceholder"
            >
              <template #prefix>
                <Search class="size-4" />
              </template>
            </Input>
          </div>

          <Scrollbar class="h-full min-h-0">
            <div class="px-3">
              <ThemeGlobalTokenPanel
                v-if="scope === 'global'"
                v-model:category="globalCategory"
                :draft="draft"
                :defaults="defaultSeed"
                :resolved="resolvedPreview"
                :query="query"
                @mode="setMode"
                @material="selectMaterial"
                @profile="applyProfile"
                @reset-primary="resetPrimaryColor"
                @primary="setPrimaryColor"
                @seed-color="setSeedColor"
                @seed-number="setSeedNumber"
                @reset-seed="resetSeed"
              />
              <ThemeComponentTokenPanel
                v-else
                v-model="component"
                :defaults="defaultTokens"
                :resolved="resolvedPreview"
                :query="query"
                @change="setTokenOverride"
                @reset="resetTokenOverride"
                @component-number="setComponentNumber"
                @reset-component-number="resetComponentNumber"
              />
            </div>
          </Scrollbar>
        </Card>

        <ThemePreviewCanvas
          class="min-h-0 @min-[760px]:grid"
          :class="mobilePreviewOpen ? 'grid' : 'hidden'"
          :theme="previewTheme"
          :style="previewStyle"
          :board-width="boardWidth"
          :board-height="boardHeight"
          :styles-revision="stylesRevision"
        >
          <template #actions>
            <Segmented v-model="preview" :class="ns.e('preview-type')" :aria-label="messages.previewType" size="small" :options="previewOptions" />
          </template>
          <slot v-if="previewReady" name="preview" :scene="preview" :theme="resolvedPreview" :variables="previewStyle" :options="themeOptions" />
        </ThemePreviewCanvas>
      </div>
    </section>
  </div>
</template>
