<script setup lang="ts">
import type { SidebarChildItem } from '../types'
import { ChevronDown } from '@lucide/vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import Popover from '../../popover/Popover.vue'

withDefaults(defineProps<{
  item: SidebarChildItem
  active: boolean
  collapsed: boolean
  popperClass?: string
  nested?: boolean
  expandable?: boolean
  expanded?: boolean
  controls?: string
  disabled?: boolean
}>(), {
  nested: false,
  expandable: false,
  expanded: false,
  disabled: false,
})

const emit = defineEmits<{
  activate: []
}>()
const ns = useNamespace('sidebar')
</script>

<template>
  <Popover
    trigger="hover" placement="right" role="tooltip" :show-after="800" :disabled="!collapsed"
    :enterable="false" :popper-class="popperClass" class="relative z-10 w-full"
  >
    <template #reference="{ close }">
      <!-- 选中背景滑到目标后，再淡出悬停底色 -->
      <button
        type="button"
        class="relative inline-flex w-full cursor-pointer items-center rounded-z border-0 bg-transparent font-emphasis transition-colors duration-z-fast ease-z-standard outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-z-control-outline disabled:cursor-not-allowed disabled:text-z-text-disabled"
        :class="[
          ns.e('item'), ns.is('active', active), ns.is('disabled', disabled || item.disabled),
          ns.is('expanded', expandable && !collapsed && expanded), ns.is('nested', nested),
          nested ? 'h-10 gap-2 px-3 text-left text-z-sm' : 'h-11.5 text-sm leading-[1.15]',
          collapsed ? 'justify-center' : nested ? '' : 'gap-3 px-4',
          active ? 'text-z-text hover:delay-(--z-motion-slow)' : 'text-z-text-secondary enabled:hover:bg-z-menu-item-hover-bg enabled:hover:text-z-text',
        ]"
        :disabled="disabled || item.disabled"
        :aria-label="collapsed ? item.label : undefined"
        :aria-current="active && !expandable ? 'page' : undefined"
        :aria-expanded="expandable && !collapsed ? expanded : undefined"
        :aria-controls="expandable && !collapsed ? controls : undefined"
        @click="close(); emit('activate')"
      >
        <component
          :is="item.icon"
          v-if="item.icon"
          :class="ns.e('icon')"
          class="shrink-0"
          :size="nested ? 16 : 20"
          :stroke-width="active ? 2.5 : undefined"
        />
        <span
          class="min-w-0 overflow-hidden whitespace-nowrap text-left"
          :class="[
            ns.e('label'),
            collapsed ? 'pointer-events-none w-0 -translate-x-1.5 opacity-0' : 'flex-1 truncate translate-x-0 opacity-100',
            nested ? undefined : 'transition-[opacity,translate] duration-z-base ease-z-enter',
          ]"
          :aria-hidden="collapsed || undefined"
        >
          {{ item.label }}
        </span>
        <ChevronDown
          v-if="expandable && !collapsed"
          class="size-4 shrink-0 transition-transform duration-z-base ease-z-enter"
          :class="[ns.e('arrow'), expanded ? undefined : '-rotate-90']"
        />
      </button>
    </template>
    <span class="block px-3 py-2 text-z-sm whitespace-nowrap" :class="ns.e('tooltip')">{{ item.label }}</span>
  </Popover>
</template>
