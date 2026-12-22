<script setup lang="ts">
import type { MenuEntry } from './context'
import type { MenuItemClicked, MenuProps } from './types'
import { onClickOutside } from '@vueuse/core'
import { computed, provide, shallowReactive, shallowRef, useTemplateRef, watch } from 'vue'
import { useNamespace } from '../../shared/composables/useNamespace'
import { useMenuIndicator } from './composables/useMenuIndicator'
import { menuKey } from './context'

const props = withDefaults(defineProps<MenuProps>(), {
  mode: 'vertical',
  collapseTransition: true,
  defaultActive: '',
  defaultOpeneds: () => [],
  menuTrigger: 'hover',
  showTimeout: 300,
  hideTimeout: 300,
  popperOffset: 6,
})
const emit = defineEmits<{
  select: [index: string, indexPath: string[], item: MenuItemClicked]
  open: [index: string, indexPath: string[]]
  close: [index: string, indexPath: string[]]
}>()
defineSlots<{ default: () => unknown }>()
const ns = useNamespace('menu')
const root = useTemplateRef('root')
const entries = shallowReactive(new Map<string, MenuEntry>())
const selected = shallowRef(props.defaultActive)
const expanded = shallowRef([...props.defaultOpeneds])
const popup = shallowRef<string[]>([])
const collapsed = computed(() => props.mode === 'vertical' && props.collapse)
const floating = computed(() => props.mode === 'horizontal' || collapsed.value)
const opened = computed(() => floating.value ? popup.value : expanded.value)
const active = computed(() => entries.get(selected.value)?.path ?? [])
// 选中背景停在当前可见的最深一层。浮层内的高亮由子菜单自行绘制。
const current = computed(() => floating.value
  ? active.value[0]
  : active.value.find(index => !expanded.value.includes(index)) ?? active.value.at(-1))
useMenuIndicator(current, useTemplateRef('indicator'))

function register(entry: MenuEntry) {
  const index = entry.path.at(-1)!
  entries.set(index, entry)
  return () => entries.delete(index)
}

function expandPath(path: string[]) {
  // 选中已展开的子项时，路径没有变化，不要再触发一次布局更新。
  if ((!props.uniqueOpened || path.length === expanded.value.length) && path.every(key => expanded.value.includes(key)))
    return
  expanded.value = props.uniqueOpened
    ? path
    : [
        ...new Set(expanded.value.concat(path)),
      ]
}

function open(index: string) {
  const item = entries.get(index)
  if (!item?.submenu || item.disabled || item.path.every(key => opened.value.includes(key)))
    return
  if (floating.value)
    popup.value = item.path
  else
    expandPath(item.path)
  emit('open', index, [...item.path])
}

function close(index: string) {
  const item = entries.get(index)
  if (!item?.submenu || !opened.value.includes(index))
    return
  if (floating.value)
    popup.value = item.path.slice(0, -1)
  else
    expanded.value = expanded.value.filter(key => !entries.get(key)?.path.includes(index))
  emit('close', index, [...item.path])
}

function select(item: MenuItemClicked) {
  if (popup.value.length)
    close(popup.value[0]!)
  selected.value = item.index
  emit('select', item.index, [...item.indexPath], item)
}

function updateActiveIndex(index: string) {
  selected.value = index
}

watch(() => props.defaultActive, updateActiveIndex)
watch(() => [...props.defaultOpeneds], (next, previous) => {
  if (next.length !== previous.length || next.some((key, i) => key !== previous[i]))
    expanded.value = next
})
watch([active, floating], ([path, isFloating]) => {
  if (!isFloating && path.length > 1)
    expandPath(path.slice(0, -1))
})
watch([
  collapsed,
  () => props.mode,
], () => {
  popup.value = []
})
watch(() => props.closeOnClickOutside && !floating.value && expanded.value.length > 0, (active, _, onCleanup) => {
  if (active)
    onCleanup(onClickOutside(root, () => expanded.value.forEach(close)))
}, { immediate: true })
provide(menuKey, {
  props,
  collapsed,
  floating,
  active,
  current,
  opened,
  register,
  open,
  close,
  select,
})
defineExpose({ open, close, updateActiveIndex })
</script>

<template>
  <nav
    ref="root"
    :class="[ns.b(), ns.m(mode), ns.is('collapse', collapsed), ns.is('animated', collapseTransition)]"
  >
    <slot />
    <span v-if="current !== undefined" ref="indicator" :class="ns.e('indicator')" aria-hidden="true">
      <span :key="selected" :class="ns.e('signal')" />
    </span>
  </nav>
</template>
