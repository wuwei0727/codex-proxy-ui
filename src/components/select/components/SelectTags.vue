<script setup lang="ts" generic="Value extends string | number">
import type { SelectSlots, SelectTag } from '../types'
import { computed, nextTick } from 'vue'
import { useLocale } from '../../../locale/context'
import TagOverflow from '../../../shared/components/TagOverflow.vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { inputTagClass } from '../../../shared/styles/input'
import Tag from '../../tag/Tag.vue'

const props = defineProps<{
  options: SelectTag<Value>[]
  size: 'small' | 'default'
  disabled?: boolean
  collapse?: boolean
  tooltip?: boolean
  limit: number
  menuOpen: boolean
}>()
const emit = defineEmits<{ remove: [value: Value], focusControl: [] }>()
defineSlots<Pick<SelectSlots<Value>, 'tag' | 'label'>>()
const ns = useNamespace('select')
const locale = useLocale()

const visible = computed(() => props.collapse
  ? props.options.slice(0, Math.max(1, props.limit))
  : props.options)
const hidden = computed(() => props.options.slice(visible.value.length))

async function deleteTag(event: MouseEvent, option: SelectTag<Value>) {
  event.stopPropagation()
  emit('remove', option.value)
  if (event.detail === 0) {
    await nextTick()
    emit('focusControl')
  }
}
</script>

<template>
  <div v-if="$slots.tag" class="contents [&_button]:pointer-events-auto" :class="ns.e('tags')">
    <slot name="tag" :data="options" :select-disabled="!!disabled" :delete-tag="deleteTag" />
  </div>
  <div v-else class="contents" :class="ns.e('tags')">
    <Tag
      v-for="option in visible"
      :key="option.value"
      :size="size"
      :closable="!disabled && !option.disabled"
      :disabled="disabled"
      :close-label="locale.select.remove(option.label)"
      class="min-w-0 [&_button]:pointer-events-auto"
      :class="[ns.e('tag'), inputTagClass]"
      @close="deleteTag($event, option)"
    >
      <slot name="label" :label="option.label" :value="option.value" :index="option.index">
        <span class="block max-w-48 truncate">{{ option.label }}</span>
      </slot>
    </Tag>
    <TagOverflow
      v-if="hidden.length"
      :items="hidden"
      :size="size"
      :tooltip="Boolean(tooltip)"
      :disabled="disabled"
      :blocked="menuOpen"
      :more-label="locale.select.more(hidden.length)"
      :panel-label="locale.select.remaining"
      :close-label="locale.select.remove"
      @remove="emit('remove', $event)"
      @focus-control="emit('focusControl')"
    />
  </div>
</template>
