---
layout: page
pageClass: playground-landing
sidebar: false
outline: false
title: Codex Proxy UI
description: 面向管理端与插件的 Vue 3 组件库，在线体验主题、表单与交互组件
---

<script setup lang="ts">
import HomeLab from './.vitepress/theme/HomeLab.vue'
import HomePage from './.vitepress/theme/HomePage.vue'
</script>

<HomePage>
<HomeLab>

<template #input-tag>

<<< @/examples/InputTagDragDemo.vue

</template>

<template #segmented>

<<< @/examples/SegmentedDemo.vue

</template>

<template #color-picker>

<<< @/examples/ColorPickerDemo.vue

</template>

<template #switch>

<<< @/examples/SwitchTextDemo.vue

</template>

<template #slider>

<<< @/examples/SliderDemo.vue

</template>

</HomeLab>
</HomePage>
