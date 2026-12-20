<script setup lang="ts">
import type { Component } from 'vue'
import type { Theme, ThemeComponentOverrides, ThemeTokenName } from '../../../theme'
import type { ThemeEditorComponent } from '../types'
import {
  AppWindow,
  Compass,
  CreditCard,
  FormInput,
  LayoutPanelLeft,
  MousePointerClick,
  TableProperties,
} from '@lucide/vue'
import { computed } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { supportsThemeTokenAlpha } from '../../../theme'
import { useEditorLocale } from '../composables/useEditorLocale'
import { tokenSearch } from '../utils/tokenSearch'
import ThemeColorTokenField from './ThemeColorTokenField.vue'
import ThemeNumberTokenField from './ThemeNumberTokenField.vue'
import ThemeTextTokenField from './ThemeTextTokenField.vue'

const props = defineProps<{
  defaults: Theme['tokens']
  resolved: Theme
  query: string
}>()

const emit = defineEmits<{
  change: [name: ThemeTokenName, value: string]
  reset: [name: ThemeTokenName]
  componentNumber: [key: keyof ThemeComponentOverrides, value: number, name: ThemeTokenName]
  resetComponentNumber: [key: keyof ThemeComponentOverrides]
}>()

const ns = useNamespace('theme-editor')
const messages = useEditorLocale()

interface ComponentOption {
  id: ThemeEditorComponent
  label: string
  description: string
  icon: Component
}

interface TokenField {
  name: ThemeTokenName
  label: string
  description: string
}

type EditableToken = TokenField & (
  | { kind: 'color' }
  | { kind: 'shadow' }
  | { kind: 'number', componentKey: keyof ThemeComponentOverrides, min: number, max: number }
)

const component = defineModel<ThemeEditorComponent>({ required: true })

const components = computed<readonly ComponentOption[]>(() => ([
  {
    id: 'action',
    label: 'Action',
    description: messages.value.buttonsAndActions,
    icon: MousePointerClick,
  },
  {
    id: 'form',
    label: 'Form',
    description: messages.value.formsAndInput,
    icon: FormInput,
  },
  {
    id: 'surface',
    label: 'Surface',
    description: messages.value.cardsAndContainers,
    icon: CreditCard,
  },
  {
    id: 'data',
    label: 'Data Display',
    description: messages.value.dataDisplay,
    icon: TableProperties,
  },
  {
    id: 'navigation',
    label: 'Navigation',
    description: messages.value.navigation,
    icon: Compass,
  },
  {
    id: 'layout',
    label: 'Layout',
    description: messages.value.layoutAndScrolling,
    icon: LayoutPanelLeft,
  },
]))

function color(name: ThemeTokenName, label: string, description: string): EditableToken {
  return {
    name,
    label,
    description,
    kind: 'color',
  }
}

function shadow(name: ThemeTokenName, label: string, description: string): EditableToken {
  return {
    name,
    label,
    description,
    kind: 'shadow',
  }
}

function radius(name: ThemeTokenName, label: string, componentKey: keyof ThemeComponentOverrides, description: string = componentKey): EditableToken {
  return {
    name,
    label,
    description,
    kind: 'number',
    componentKey,
    min: 0,
    max: 32,
  }
}

const tokenCatalog = computed<Record<ThemeEditorComponent, readonly EditableToken[]>>(() => ({
  action: [
    color('button-primary-color', messages.value.mainButtonText, 'primaryColor'),
    color('button-primary-bg', messages.value.mainButtonBackground, 'primaryBg'),
    color('button-primary-hover-bg', messages.value.mainButtonHover, 'primaryHoverBg'),
    color('button-primary-active-bg', messages.value.mainButtonActive, 'primaryActiveBg'),
    color('button-secondary-bg', messages.value.secondaryButtonBackground, 'secondaryBg'),
    color('button-secondary-hover-bg', messages.value.secondaryButtonHover, 'secondaryHoverBg'),
    color('button-secondary-active-bg', messages.value.secondaryButtonActive, 'secondaryActiveBg'),
    color('icon-button-secondary-bg', messages.value.secondaryIconButtonBackground, 'secondaryBg'),
    color('icon-button-secondary-hover-bg', messages.value.secondaryIconButtonHover, 'secondaryHoverBg'),
    color('icon-button-secondary-active-bg', messages.value.secondaryIconButtonActive, 'secondaryActiveBg'),
    shadow('button-shadow', messages.value.solidButtonShadow, 'solidButtonShadow'),
    shadow('button-active-shadow', messages.value.solidButtonActiveShadow, 'solidButtonActiveShadow'),
  ],
  form: [
    color('switch-unchecked-bg', messages.value.switchUncheckedBg, 'switchUncheckedBg'),
    color('input-tag-bg', messages.value.inputTagBg, 'inputTagBg'),
    color('input-bg', messages.value.inputBoxBackground, 'controlBg'),
    color('input-hover-bg', messages.value.inputBoxHover, 'hoverBg'),
    color('input-active-bg', messages.value.inputBoxActive, 'activeBg'),
    shadow('input-shadow', messages.value.inputBoxShadow, 'shadow'),
    shadow('input-hover-shadow', messages.value.inputBoxHoverShadow, 'hoverShadow'),
    shadow('input-active-shadow', messages.value.inputBoxFocusOuterCircle, 'activeShadow'),
    color('input-error-active-bg', messages.value.inputErrorActiveBg, 'inputErrorActiveBg'),
    shadow('input-error-active-shadow', messages.value.inputErrorActiveShadow, 'inputErrorActiveShadow'),
    color('segmented-track-bg', messages.value.segmentedTrackBg, 'segmentedTrackBg'),
    color('segmented-selected-bg', messages.value.segmentedSelectedBg, 'segmentedSelectedBg'),
    shadow('segmented-selected-shadow', messages.value.segmentedSelectedShadow, 'segmentedSelectedShadow'),
    color('option-card-bg', messages.value.optionCardBg, 'optionCardBg'),
    color('option-card-hover-bg', messages.value.optionCardHoverBg, 'optionCardHoverBg'),
    color('option-card-selected-bg', messages.value.optionCardSelectedBg, 'optionCardSelectedBg'),
  ],
  surface: [
    color('card-bg', messages.value.cardBackground, 'colorBgContainer'),
    radius('card-border-radius', messages.value.cardRoundedCorners, 'cardBorderRadius', 'borderRadius'),
    shadow('card-shadow', messages.value.cardShadow, 'cardShadow'),
    color('modal-bg', messages.value.popUpBackground, 'contentBg'),
    radius('modal-border-radius', messages.value.modalBorderRadius, 'modalBorderRadius'),
    shadow('modal-shadow', messages.value.modalShadow, 'modalShadow'),
    color('popover-header-bg', messages.value.floatingTitleBackground, 'headerBg'),
    shadow('popover-shadow', messages.value.popoverShadow, 'popoverShadow'),
    radius('notification-border-radius', messages.value.notificationBorderRadius, 'notificationBorderRadius'),
  ],
  data: [
    {
      name: 'table-row-height',
      label: messages.value.tableRowHeight,
      kind: 'number',
      description: 'rowHeight',
      componentKey: 'tableRowHeight',
      min: 44,
      max: 84,
    },
    color('table-header-bg', messages.value.headerBackground, 'headerBg'),
    color('table-row-bg', messages.value.lineBackground, 'rowBg'),
    color('table-row-stripe-bg', messages.value.zebraPatternBackground, 'rowStripeBg'),
    color('table-row-hover-bg', messages.value.rowHover, 'rowHoverBg'),
    color('table-row-selected-bg', messages.value.selectedRowBackground, 'rowSelectedBg'),
    color('table-row-selected-hover-bg', messages.value.selectRowHover, 'rowSelectedHoverBg'),
    color('progress-remaining-color', messages.value.progressTrack, 'progressRemainingColor'),
    color('pagination-active-bg', messages.value.paginationActiveBg, 'paginationActiveBg'),
    color('pagination-active-color', messages.value.paginationActiveColor, 'paginationActiveColor'),
  ],
  navigation: [
    color('menu-item-hover-bg', messages.value.menuItemHoverBg, 'menuItemHoverBg'),
    color('menu-item-selected-bg', messages.value.menuSelectionBackground, 'itemSelectedBg'),
    shadow('menu-item-selected-shadow', messages.value.menuItemSelectedShadow, 'menuItemSelectedShadow'),
  ],
  layout: [
    color('brand-mark-bg', messages.value.brandMarkBg, 'brandMarkBg'),
    color('layout-sider-bg', messages.value.sidebarBackground, 'siderBg'),
    radius('layout-sider-border-radius', messages.value.layoutSiderBorderRadius, 'layoutSiderBorderRadius'),
    shadow('layout-sider-shadow', messages.value.sidebarShadow, 'siderShadow'),
    color('scrollbar-thumb-bg', messages.value.scrollBarSlider, 'scrollbarThumbBg'),
    color('scrollbar-thumb-hover-bg', messages.value.scrollBarHover, 'scrollbarThumbHoverBg'),
  ],
}))

const searching = computed(() => Boolean(props.query.trim()))
const visibleGroups = computed(() => {
  const matches = tokenSearch(props.query)
  return components.value
    .filter(option => searching.value || option.id === component.value)
    .map(option => ({
      ...option,
      tokens: tokenCatalog.value[option.id].filter(token => matches(token.label, token.name, token.description, option.label, option.description)),
    }))
    .filter(group => group.tokens.length)
})

function overridden(name: ThemeTokenName) {
  return props.resolved.tokens[name] !== props.defaults[name]
}

function numericTokenValue(name: ThemeTokenName) {
  return Number.parseFloat(props.resolved.tokens[name])
}
</script>

<template>
  <div class="grid gap-4" :class="ns.e('component-panel')">
    <section v-if="!searching" aria-labelledby="component-catalog-title">
      <div class="mb-2 flex items-center gap-2 px-1">
        <AppWindow class="size-3.5 text-z-primary-text" />
        <h3 id="component-catalog-title" class="m-0 text-z font-heavy text-z-text">
          {{ messages.kindLabel }}
        </h3>
      </div>
      <div class="grid grid-cols-2 gap-2" role="listbox" :class="ns.e('components')" :aria-label="messages.componentTokenComponentFamily">
        <button
          v-for="option in components"
          :key="option.id"
          type="button"
          role="option"
          class="flex min-h-14 items-center gap-2.5 rounded-z-lg px-3 text-left outline-none transition-[background-color,box-shadow] duration-z-fast motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-z-control-outline"
          :class="[ns.e('component'), ns.is('selected', component === option.id), component === option.id ? 'bg-z-option-card-selected shadow-z-tertiary' : 'bg-z-option-card hover:bg-z-option-card-hover']"
          :aria-selected="component === option.id"
          @click="component = option.id"
        >
          <component :is="option.icon" class="size-4 shrink-0" :class="component === option.id ? 'text-z-primary-on-container' : 'text-z-text-tertiary'" />
          <span class="min-w-0">
            <strong class="block truncate text-z-xs font-bold text-z-text">{{ option.label }}</strong>
            <span class="mt-0.5 block text-[9px] font-emphasis text-z-text-quaternary">{{ option.description }}</span>
          </span>
        </button>
      </div>
    </section>

    <section v-for="group in visibleGroups" :key="group.id" :class="ns.e('group')" class="grid gap-2" :aria-label="`${group.label} Component Token`">
      <h3 v-if="searching" class="px-1 text-z font-heavy text-z-text">
        {{ group.label }}
      </h3>
      <template v-for="token in group.tokens" :key="token.name">
        <ThemeColorTokenField
          v-if="token.kind === 'color'"
          :show-alpha="supportsThemeTokenAlpha(token.name)"
          :label="token.label"
          :token="token.description"
          :value="resolved.tokens[token.name]"
          :overridden="overridden(token.name)"
          @change="emit('change', token.name, $event)"
          @reset="emit('reset', token.name)"
        />
        <ThemeTextTokenField
          v-else-if="token.kind === 'shadow'"
          :label="token.label"
          :token="token.description"
          :value="resolved.tokens[token.name]"
          :overridden="overridden(token.name)"
          @change="emit('change', token.name, $event)"
          @reset="emit('reset', token.name)"
        />
        <ThemeNumberTokenField
          v-else
          :label="token.label"
          :token="token.description"
          :value="numericTokenValue(token.name)"
          :min="token.min"
          :max="token.max"
          :overridden="overridden(token.name)"
          @change="emit('componentNumber', token.componentKey, $event, token.name)"
          @reset="emit('resetComponentNumber', token.componentKey)"
        />
      </template>
    </section>
    <div v-if="visibleGroups.length === 0" :class="ns.e('empty')" class="rounded-z-lg bg-z-fill-quaternary px-3 py-6 text-center text-z-xs font-emphasis text-z-text-quaternary">
      {{ messages.noMatchingToken }}
    </div>
  </div>
</template>
