<script setup lang="ts">
import type { Theme, ThemeColorPresetId, ThemeMode, ThemePresetId, ThemeSeedColors, ThemeSeedDimensions, ThemeSeedOverrides } from '../../../theme'
import type { ThemeEditorDraft, ThemeEditorGlobalCategory } from '../types'
import { Check, ChevronDown, Laptop, Moon, PanelsTopLeft, Sparkles, Sun } from '@lucide/vue'
import { computed, shallowRef } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { themeColorPresets, themePresets } from '../../../theme'
import Segmented from '../../segmented/Segmented.vue'
import { useEditorLocale } from '../composables/useEditorLocale'
import { tokenSearch } from '../utils/tokenSearch'
import ThemeColorTokenField from './ThemeColorTokenField.vue'
import ThemeNumberTokenField from './ThemeNumberTokenField.vue'
import ThemeScene from './ThemeScene.vue'

const props = defineProps<{
  draft: ThemeEditorDraft
  defaults: Theme['seedTokens']
  resolved: Theme
  query: string
}>()

const emit = defineEmits<{
  mode: [value: ThemeMode]
  material: [value: ThemePresetId]
  resetPrimary: []
  profile: [value: ThemeColorPresetId]
  primary: [value: string]
  seedColor: [key: keyof ThemeSeedColors, value: string]
  seedNumber: [key: keyof ThemeSeedDimensions, value: number]
  resetSeed: [key: keyof ThemeSeedOverrides]
}>()

const uiLocale = useLocale()
const ns = useNamespace('theme-editor')
const messages = useEditorLocale()

const category = defineModel<ThemeEditorGlobalCategory>('category', { required: true })
const derivedOpen = shallowRef(false)
const searching = computed(() => Boolean(props.query.trim()))
const matches = computed(() => tokenSearch(props.query))

const localizedPresets = computed(() => themeColorPresets.map(p => ({
  ...p,
  ...uiLocale.value.theme[p.id],
})))
const colorPresets = themeColorPresets.map(preset => preset.seed)
const themePresetDetails = computed(() => ({
  default: {
    label: messages.value.defaultMaterial,
    icon: PanelsTopLeft,
  },
  soft: {
    label: messages.value.softMaterial,
    icon: Sparkles,
  },
}))
const themePresetOptions = computed(() => themePresets.map(preset => ({
  ...themePresetDetails.value[preset.id],
  value: preset.id,
})))
const categoryOptions = computed(() => ([
  {
    label: messages.value.color,
    value: 'color',
  },
  {
    label: messages.value.size,
    value: 'size',
  },
  {
    label: messages.value.style,
    value: 'style',
  },
]))
const modeOptions = computed(() => ([
  {
    label: messages.value.systemMode,
    value: 'system',
    icon: Laptop,
  },
  {
    label: messages.value.lightColor,
    value: 'light',
    icon: Sun,
  },
  {
    label: messages.value.dark,
    value: 'dark',
    icon: Moon,
  },
]))
const semanticColorFields = computed(() =>
  [
    {
      key: 'colorSuccess' as const,
      label: messages.value.successColor,
      token: 'colorSuccess',
      value: props.resolved.seedTokens.colorSuccess,
      description: messages.value.successFeedbackAndStatus,
    },
    {
      key: 'colorWarning' as const,
      label: messages.value.warningColor,
      token: 'colorWarning',
      value: props.resolved.seedTokens.colorWarning,
      description: messages.value.limitAndRiskReminder,
    },
    {
      key: 'colorError' as const,
      label: messages.value.wrongColor,
      token: 'colorError',
      value: props.resolved.seedTokens.colorError,
      description: messages.value.dangerHelp,
    },
    {
      key: 'colorInfo' as const,
      label: messages.value.informationColor,
      token: 'colorInfo',
      value: props.resolved.seedTokens.colorInfo,
      description: messages.value.systemAndRequestInformation,
    },
    {
      key: 'colorLink' as const,
      label: messages.value.linkColor,
      token: 'colorLink',
      value: props.resolved.seedTokens.colorLink,
      description: messages.value.linksAndJumps,
    },
    {
      key: 'colorTextBase' as const,
      label: messages.value.basicTextColor,
      token: 'colorTextBase',
      value: props.resolved.seedTokens.colorTextBase,
      description: messages.value.textAndInformationLevels,
    },
    {
      key: 'colorBgBase' as const,
      label: messages.value.basicBackgroundColor,
      token: 'colorBgBase',
      value: props.resolved.seedTokens.colorBgBase,
      description: messages.value.pageAndContainerBase,
    },
  ].filter(field => matches.value(field.label, field.token, field.description)),
)

const numberFields = computed(() => ([
  {
    category: 'size',
    key: 'fontSize',
    label: messages.value.basicFontSize,
    min: 11,
    max: 17,
  },
  {
    category: 'size',
    key: 'sizeUnit',
    label: messages.value.basicSpacing,
    min: 3,
    max: 6,
  },
  {
    category: 'size',
    key: 'sizeStep',
    label: messages.value.sizeStep,
    min: 2,
    max: 8,
  },
  {
    category: 'size',
    key: 'controlHeight',
    label: messages.value.controlHeight,
    min: 28,
    max: 52,
  },
  {
    category: 'style',
    key: 'borderRadius',
    label: messages.value.universalFillet,
    min: 0,
    max: 20,
  },
  {
    category: 'style',
    key: 'shadowStrength',
    label: messages.value.shadowIntensity,
    min: 0,
    max: 140,
  },
] as const).filter(field => searching.value
  ? matches.value(field.label, field.key)
  : field.category === category.value))

const showPrimary = computed(() => matches.value(messages.value.brandColorLabel, messages.value.brandMainColor))
const showPresets = computed(() => matches.value(messages.value.title) || localizedPresets.value.some(p => matches.value(p.label)))

const derivedTokens = computed(() =>
  Object.entries(props.resolved.tokens)
    .filter(([name]) => name.startsWith('color-') || name.startsWith('control-'))
    .filter(([name]) => matches.value(name)),
)

const noResults = computed(() => searching.value
  && !showPresets.value && !matches.value(messages.value.material) && !showPrimary.value
  && !semanticColorFields.value.length && !derivedTokens.value.length && !numberFields.value.length)

function seedOverridden(key: keyof ThemeSeedOverrides) {
  return props.resolved.seedTokens[key] !== props.defaults[key]
}
</script>

<template>
  <div class="grid gap-4" :class="ns.e('global-panel')">
    <div class="grid gap-2 rounded-z-lg bg-z-bg-container p-2">
      <Segmented
        :model-value="draft.mode"
        :class="ns.e('mode')"
        :aria-label="messages.themeMode"
        display="icon"
        :options="modeOptions"
        class="w-full"
        @update:model-value="emit('mode', $event as ThemeMode)"
      />
    </div>

    <section v-if="showPresets" class="grid gap-2">
      <h3 class="m-0 px-1 text-z font-heavy text-z-text">
        {{ messages.title }}
      </h3>
      <div class="grid grid-cols-2 gap-2" role="radiogroup" :class="ns.e('presets')" :aria-label="messages.title">
        <button
          v-for="preset in localizedPresets"
          :key="preset.id"
          type="button"
          role="radio"
          class="relative flex min-h-20 flex-col items-stretch justify-between gap-2 rounded-z-lg p-2.5 text-left outline-none transition-[background-color,box-shadow] duration-z-fast motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-z-control-outline"
          :class="[ns.e('preset'), ns.is('selected', draft.color === preset.id), draft.color === preset.id ? 'bg-z-option-card-selected shadow-z-tertiary' : 'bg-z-option-card hover:bg-z-option-card-hover']"
          :aria-checked="draft.color === preset.id"
          :aria-label="`${preset.label}: ${preset.description}`"
          @click="emit('profile', preset.id)"
        >
          <ThemeScene :color="preset.id" :style="{ color: preset.seed }" />
          <span class="min-w-0 pr-4">
            <strong class="block text-z-xs font-heavy text-z-text">{{ preset.label }}</strong>
            <span class="mt-0.5 block truncate text-[9px] font-emphasis text-z-text-quaternary">
              {{ preset.description }}
            </span>
          </span>
          <Check
            v-if="draft.color === preset.id"
            class="absolute right-2 bottom-2 size-3 text-z-primary-on-container"
            stroke-width="3"
          />
        </button>
      </div>
    </section>

    <section v-if="matches(messages.material)" class="grid gap-2">
      <h3 class="m-0 px-1 text-z font-heavy text-z-text">
        {{ messages.material }}
      </h3>
      <Segmented
        :model-value="draft.preset"
        :class="ns.e('material')"
        :aria-label="messages.material"
        :options="themePresetOptions"
        class="w-full"
        @update:model-value="emit('material', $event as ThemePresetId)"
      />
    </section>

    <Segmented v-if="!searching" v-model="category" :class="ns.e('category')" :aria-label="messages.globalTokenClassification" :options="categoryOptions" class="w-full" />

    <template v-if="searching || category === 'color'">
      <section v-if="showPrimary" class="grid gap-2">
        <ThemeColorTokenField
          :label="messages.brandMainColor"
          token="colorPrimary"
          :value="resolved.seedTokens.colorPrimary"
          :description="messages.paletteDescription"
          :predefine="colorPresets"
          :overridden="draft.color === 'custom'"
          @change="emit('primary', $event)"
          @reset="emit('resetPrimary')"
        />
      </section>

      <section v-if="semanticColorFields.length > 0" class="grid gap-2" aria-labelledby="theme-semantic-title">
        <h3 id="theme-semantic-title" class="m-0 px-1 text-z font-heavy text-z-text">
          {{ messages.semanticColorsTitle }}
        </h3>
        <ThemeColorTokenField
          v-for="field in semanticColorFields"
          :key="field.key"
          :label="field.label"
          :token="field.token"
          :value="field.value"
          :description="field.description"
          :predefine="colorPresets"
          :overridden="seedOverridden(field.key)"
          @change="emit('seedColor', field.key, $event)"
          @reset="emit('resetSeed', field.key)"
        />
      </section>

      <details
        v-if="derivedTokens.length > 0"
        :open="derivedOpen"
        :class="ns.e('derived')"
        class="group rounded-z-lg bg-z-bg-container shadow-z-tertiary"
        @toggle="derivedOpen = ($event.target as HTMLDetailsElement).open"
      >
        <summary
          class="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 text-z-sm font-bold text-z-text"
        >
          {{ messages.derivedVariablesMapAliasToken }}
          <ChevronDown class="size-3.5 transition-transform duration-z-fast group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <div v-if="derivedOpen" class="grid gap-1 px-2 pb-2">
          <div
            v-for="[name, value] in derivedTokens"
            :key="name"
            class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-z bg-z-fill-quaternary px-2.5 py-2"
          >
            <code class="truncate font-mono text-[9px] text-z-text-secondary">{{ name }}</code>
            <span class="flex items-center gap-2">
              <span class="size-3 rounded-full shadow-z-tertiary" :style="{ backgroundColor: value }" />
              <code class="font-mono text-[9px] text-z-text-quaternary">{{ value }}</code>
            </span>
          </div>
        </div>
      </details>
    </template>

    <section v-if="numberFields.length" class="grid gap-2">
      <ThemeNumberTokenField
        v-for="field in numberFields"
        :key="field.key"
        :label="field.label"
        :token="field.key"
        :value="resolved.seedTokens[field.key]"
        :min="field.min"
        :max="field.max"
        :unit="field.key === 'shadowStrength' ? '%' : 'px'"
        :overridden="seedOverridden(field.key)"
        @change="emit('seedNumber', field.key, $event)"
        @reset="emit('resetSeed', field.key)"
      />
    </section>
    <div
      v-if="noResults"
      :class="ns.e('empty')"
      class="rounded-z-lg bg-z-fill-quaternary px-3 py-6 text-center text-z-xs font-emphasis text-z-text-quaternary"
    >
      {{ messages.noMatchingToken }}
    </div>
  </div>
</template>
