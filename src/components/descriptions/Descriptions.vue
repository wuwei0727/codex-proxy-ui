<script setup lang="ts">
import type { VNode } from 'vue'
import type { DescriptionsProps } from './types'
import { computed, useId } from 'vue'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useNamespace } from '../../shared/composables/useNamespace'
import { flattenSlotNodes } from '../../shared/utils/slotNodes'
import DescriptionsItem from './components/DescriptionsItem.vue'
import { descriptionRows } from './utils/rows'

const props = withDefaults(defineProps<DescriptionsProps>(), {
  column: 3,
  direction: 'horizontal',
  title: '',
  extra: '',
})
const slots = defineSlots<{
  default?: () => VNode[]
  title?: () => unknown
  extra?: () => unknown
}>()
const ns = useNamespace('descriptions')
const itemNs = useNamespace('descriptions-item')
const size = useComponentSize(() => props.size || undefined)
const id = useId()
const vertical = computed(() => props.direction === 'vertical')
const separate = computed(() => vertical.value || props.border)
const cellClass = computed(() => [
  'align-top leading-normal wrap-anywhere',
  props.border ? 'rounded-z-sm @max-[17rem]:px-1.5' : 'ps-0',
  { small: 'px-2 py-1', default: 'px-3 py-2', large: 'px-4 py-3' }[size.value],
])
const labelClass = computed(() => [
  ...cellClass.value,
  itemNs.e('label'),
  'font-emphasis text-z-text-secondary',
  props.border ? 'bg-z-fill-secondary' : 'pb-0 text-z-sm',
])

function rows() {
  const items = flattenSlotNodes(slots.default?.() ?? []).filter(node => node.type === DescriptionsItem)
  return descriptionRows(items, props.column, props.labelWidth)
}
</script>

<template>
  <div
    class="min-w-0 text-z-text"
    :class="[
      ns.b(), ns.m(direction), ns.m(size), ns.is('bordered', border),
      { small: 'text-z-sm', default: 'text-z', large: 'text-z-lg' }[size],
    ]"
  >
    <div v-if="title || extra || $slots.title || $slots.extra" class="mb-3 flex flex-wrap items-center justify-between gap-2" :class="ns.e('header')">
      <div v-if="title || $slots.title" :id="id" class="font-semibold" :class="ns.e('title')">
        <slot name="title">
          {{ title }}
        </slot>
      </div>
      <div v-if="extra || $slots.extra" class="ms-auto text-z-text-secondary" :class="ns.e('extra')">
        <slot name="extra">
          {{ extra }}
        </slot>
      </div>
    </div>
    <div class="@container min-w-0 overflow-x-auto" :class="ns.e('body')">
      <table class="w-full" :class="[ns.e('table'), border ? 'border-separate border-spacing-1' : 'border-collapse']" :aria-labelledby="title || $slots.title ? id : undefined">
        <tbody>
          <template v-for="(row, rowIndex) in rows()" :key="rowIndex">
            <tr v-if="vertical" :class="ns.e('row')">
              <th
                v-for="(item, index) in row" :id="`${id}-${rowIndex}-${index}`" :key="item.key"
                :colspan="item.span" :class="[labelClass, item.labelClassName]" :style="item.labelStyle"
              >
                <component :is="item.label" />
              </th>
            </tr>
            <tr :class="ns.e('row')">
              <template v-for="(item, index) in row" :key="item.key">
                <th
                  v-if="border && !vertical" :id="`${id}-${rowIndex}-${index}`"
                  :rowspan="item.rowspan" :class="[labelClass, item.labelClassName]" :style="item.labelStyle"
                >
                  <component :is="item.label" />
                </th>
                <td
                  :headers="separate ? `${id}-${rowIndex}-${index}` : undefined"
                  :colspan="border && !vertical ? 2 * item.span - 1 : item.span"
                  :rowspan="vertical ? 2 * item.rowspan - 1 : item.rowspan"
                  :class="[
                    itemNs.b(), item.content.props?.class, cellClass, border && 'bg-z-fill-quaternary',
                    separate && [itemNs.e('content'), item.className],
                  ]"
                  :style="item.style"
                >
                  <span
                    v-if="!separate"
                    class="me-2 inline-block font-emphasis text-z-text-secondary"
                    :class="[itemNs.e('label'), item.labelClassName]" :style="item.inlineLabelStyle"
                  >
                    <component :is="item.label" />
                  </span>
                  <component :is="item.content" v-if="separate" />
                  <span v-else :class="[itemNs.e('content'), item.className]">
                    <component :is="item.content" />
                  </span>
                </td>
              </template>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
