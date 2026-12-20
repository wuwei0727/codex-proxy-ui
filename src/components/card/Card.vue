<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { CardConfigContext } from './types'
import { computed, inject } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { configProviderKey } from '../config-provider/context'

type CardPadding = 'none' | 'compact' | 'default'
const props = withDefaults(
  defineProps<CardConfigContext & {
    as?: keyof HTMLElementTagNameMap
    padding?: CardPadding
    headerClass?: string
    bodyClass?: string
    bodyStyle?: StyleValue
    footerClass?: string
    header?: string
    footer?: string
    description?: string
  }>(),
  {
    as: 'section',
    padding: 'default',
    description: undefined,
  },
)

const slots = defineSlots<{
  header?: () => unknown
  footer?: () => unknown
  title?: () => unknown
  description?: () => unknown
  actions?: () => unknown
  body?: () => unknown
  default?: () => unknown
}>()
const ns = useNamespace('card')
const config = inject(configProviderKey, null)
const shadow = computed(() => props.shadow ?? config?.value.card?.shadow ?? 'always')
const paddingClasses: Record<CardPadding, string | undefined> = {
  none: undefined,
  compact: 'p-4',
  default: 'p-5.5',
}

const hasManagedHeader = computed(
  () => Boolean(props.header || props.description || slots.actions || slots.title || slots.description),
)
const hasHeader = computed(() => Boolean(slots.header || hasManagedHeader.value))
const contentClasses = computed(() => [
  hasHeader.value ? 'mt-4' : undefined,
  'flex min-h-0 min-w-0 flex-1 flex-col',
])
</script>

<template>
  <component
    :is="props.as"
    class="overflow-hidden rounded-z-card bg-(--z-card-bg) bg-(image:--z-card-bg-image)"
    :class="[
      ns.b(), ns.m(`padding-${padding}`), ns.m(`shadow-${shadow}`),
      paddingClasses[padding], { always: 'shadow-z-card', hover: 'transition-shadow hover:shadow-z-card', never: 'shadow-none' }[shadow],
      hasHeader ? 'flex min-h-0 flex-col' : undefined,
    ]"
  >
    <template v-if="hasHeader || $slots.body || bodyClass || bodyStyle">
      <header v-if="hasHeader" class="shrink-0" :class="[ns.e('header'), headerClass]">
        <slot name="header">
          <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
            <div class="min-w-0 pt-0.5">
              <h2
                v-if="props.header || $slots.title"
                class="m-0 text-xl leading-[1.15] font-heavy text-z-text text-balance"
                :class="ns.e('title')"
              >
                <slot name="title">
                  {{ props.header }}
                </slot>
              </h2>
              <p
                v-if="props.description || $slots.description"
                class="mt-1.75 mb-0 text-z leading-[1.3] font-emphasis text-z-text-secondary text-pretty"
                :class="ns.e('description')"
              >
                <slot name="description">
                  {{ props.description }}
                </slot>
              </p>
            </div>
            <div v-if="$slots.actions" class="max-w-full shrink-0" :class="ns.e('actions')">
              <slot name="actions" />
            </div>
          </div>
        </slot>
      </header>

      <div v-if="$slots.body || $slots.default" :class="[ns.e('body'), contentClasses, bodyClass]" :style="bodyStyle">
        <slot name="body">
          <slot />
        </slot>
      </div>
    </template>

    <slot v-else />
    <footer v-if="$slots.footer || footer" class="mt-4 shrink-0" :class="[ns.e('footer'), footerClass]">
      <slot name="footer">
        {{ footer }}
      </slot>
    </footer>
  </component>
</template>
