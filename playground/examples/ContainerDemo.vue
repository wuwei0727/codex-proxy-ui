<script setup lang="ts">
import { ZAside, ZContainer, ZFooter, ZHeader, ZMain } from '@codex-proxy/ui/container'
</script>

<template>
  <ZContainer class="w-full gap-2 text-center font-emphasis">
    <ZHeader height="48px" class="grid place-items-center rounded-z bg-z-primary-container text-z-primary-text">
      Header
    </ZHeader>
    <ZContainer class="gap-2">
      <ZAside width="26%" class="grid place-items-center rounded-z bg-z-fill-secondary">
        Aside
      </ZAside>
      <ZContainer class="gap-2">
        <ZMain class="grid min-h-32 place-items-center rounded-z bg-z-fill-quaternary">
          Main
        </ZMain>
        <ZFooter height="42px" class="grid place-items-center rounded-z bg-z-fill-tertiary">
          Footer
        </ZFooter>
      </ZContainer>
    </ZContainer>
  </ZContainer>
</template>
