<script setup lang="ts">
import type { Component, VNode } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'

defineProps<{ icon: Component }>()

const ns = useNamespace('icon-picker')

function removeNativeTitle({ el }: VNode) {
  // 部分图标资源内置原生提示，选项按钮已提供名称和悬浮提示
  if (!(el instanceof Element))
    return
  el.removeAttribute('title')
  el.querySelectorAll('[title]').forEach(node => node.removeAttribute('title'))
  el.querySelectorAll('svg title').forEach(node => node.remove())
}
</script>

<template>
  <span aria-hidden="true" :class="ns.e('icon')" class="pointer-events-none grid size-4 shrink-0 place-items-center">
    <component :is="icon" class="size-full" @vue:mounted="removeNativeTitle" />
  </span>
</template>
