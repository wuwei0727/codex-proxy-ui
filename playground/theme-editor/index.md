---
layout: page
sidebar: false
outline: false
title: 主题编辑器
description: 在线调整 Codex Proxy UI 配色、材质、尺寸和组件样式，实时预览并导出 TypeScript 代码
---

<script setup lang="ts">
import { defineClientComponent } from 'vitepress'

const ThemeEditor = defineClientComponent(() => import('./ThemeEditor.vue'))
</script>

<ThemeEditor />
