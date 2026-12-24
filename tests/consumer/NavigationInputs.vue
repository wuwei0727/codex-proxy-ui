<script setup lang="ts">
import type { AutocompleteInstance } from '@codex-proxy/ui'
import { ZBacktop } from '@codex-proxy/ui'
import { ZAnchor, ZAnchorLink } from '@codex-proxy/ui/anchor'
import { ZAutocomplete } from '@codex-proxy/ui/autocomplete'
import { ZMenu, ZMenuItem, ZMenuItemGroup, ZSubMenu } from '@codex-proxy/ui/menu'
import { ref, useTemplateRef } from 'vue'

interface City { name: string, population: number }
const cities: City[] = [
  { name: '南京', population: 1 },
]
const input = ref<AutocompleteInstance<City>>()
const city = ref('')
const menu = useTemplateRef('menu')
const anchor = useTemplateRef('anchor')
</script>

<template>
  <ZMenu ref="menu" mode="horizontal" @select="index => menu?.updateActiveIndex(index)">
    <ZSubMenu index="settings">
      <template #title>
        设置
      </template>
      <ZMenuItemGroup title="位置">
        <ZMenuItem index="city">
          城市
        </ZMenuItem>
      </ZMenuItemGroup>
    </ZSubMenu>
  </ZMenu>
  <ZAutocomplete ref="input" v-model="city" :fetch-suggestions="cities" value-key="name" @focus="input?.highlight(0)">
    <template #default="{ item }">
      {{ item.population.toFixed(0) }}
    </template>
  </ZAutocomplete>
  <ZAnchor ref="anchor" @click.prevent>
    <ZAnchorLink href="#city" title="城市" />
  </ZAnchor>
  <ZBacktop @click="anchor?.scrollTo('#city')" />
</template>
