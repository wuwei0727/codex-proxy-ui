<script setup lang="ts">
import { ZEmpty, ZInput } from '@codex-proxy/ui'
import { Search as SearchIcon } from '@lucide/vue'
import { computed, onMounted, shallowRef, useTemplateRef, watch } from 'vue'

const catalog = useTemplateRef('catalog')
const query = shallowRef('')
const count = shallowRef(0)
const terms = computed(() => query.value.trim().toLowerCase().replaceAll('-', '').split(/\s+/u).filter(Boolean))
let match: HTMLAnchorElement | undefined

onMounted(() => {
  // 复用 Markdown 的标题和链接，站内搜索与总览筛选共用同一份内容。
  const cards = Array.from(catalog.value!.querySelectorAll<HTMLAnchorElement>('h2 + ul > li > a'), (link) => {
    const item = link.closest('li')!
    const category = item.parentElement?.previousElementSibling?.textContent
    const text = [
      category,
      link.textContent,
      link.pathname.split('/').at(-1),
    ].join(' ').toLowerCase().replaceAll('-', '')
    return { link, item, text }
  })
  watch(terms, (words) => {
    const matches = cards.filter(({ item, text }) => {
      item.hidden = !words.every(word => text.includes(word))
      return !item.hidden
    })
    count.value = matches.length
    match = matches.length === 1
      ? matches[0]?.link
      : undefined
  })
})

function handleKey(event: KeyboardEvent) {
  if (event.isComposing)
    return
  if (event.key === 'Escape')
    query.value = ''
  if (event.key === 'Enter')
    match?.click()
}
</script>

<template>
  <div class="catalog-header">
    <slot name="title" />
    <search class="vp-raw" aria-label="筛选组件">
      <ZInput
        id="component-query" v-model="query" aria-label="搜索组件" type="search" name="q" :prefix-icon="SearchIcon" clearable
        placeholder="搜索组件名称或用途" aria-controls="component-results" @keydown="handleKey"
      >
        <template #suffix>
          <span role="status" class="whitespace-nowrap text-z-xs text-z-text-tertiary">{{ terms.length ? `${count} 个` : '' }}</span>
        </template>
      </ZInput>
    </search>
  </div>
  <div id="component-results" ref="catalog" :class="{ 'is-filtered': terms.length }">
    <slot />
    <ZEmpty v-if="terms.length && !count" class="vp-raw mt-10" :icon="SearchIcon" title="没有找到匹配的组件" description="试试其他名称，或清空搜索查看全部组件" />
  </div>
</template>
