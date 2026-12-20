<script setup lang="ts">
import type { StepProps, StepsStatus } from '../types'
import { Check, ChevronRight, X } from '@lucide/vue'
import { computed, inject, useTemplateRef } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { statusSurface } from '../../../shared/styles/status'
import { stepsKey } from '../context'

const props = withDefaults(defineProps<StepProps>(), {
  title: '',
  description: '',
  status: '',
  icon: '',
})
defineSlots<{ title?: () => unknown, description?: () => unknown, icon?: () => unknown }>()
const steps = inject(stepsKey)
if (!steps)
  throw new Error('Step requires Steps')

const ns = useNamespace('step')
const locale = useLocale()
const group = steps.props
const index = steps.register(useTemplateRef('step'))
const current = computed(() => index.value === group.active)
const vertical = computed(() => !group.simple && group.direction === 'vertical')
const center = computed(() => !group.simple && !vertical.value && group.alignCenter)
const state = computed<StepsStatus>(() => {
  if (props.status)
    return props.status
  if (index.value < group.active)
    return group.finishStatus
  return current.value ? group.processStatus : 'wait'
})
const basis = computed(() => {
  if (group.simple || group.space === '')
    return undefined
  return typeof group.space === 'number'
    ? `${group.space}px`
    : group.space
})
const complete = computed(() => state.value === 'success' || state.value === 'finish')
const marker = {
  wait: statusSurface.default,
  process: 'bg-(--z-button-primary-bg) text-(--z-button-primary-color)',
  finish: statusSurface.primary,
  success: statusSurface.success,
  error: statusSurface.danger,
}
const text = {
  wait: 'text-z-text-secondary',
  process: 'text-z-text-heading',
  finish: 'text-z-primary-text',
  success: 'text-z-success-text',
  error: 'text-z-error-text',
}
</script>

<template>
  <li
    ref="step"
    class="group/step relative flex min-w-0 gap-2 text-z leading-5"
    :style="{ flexBasis: basis }"
    :class="[
      ns.b(), ns.is('active', current), ns.is(state, true),
      basis ? 'shrink-0' : 'flex-1',
      group.simple ? 'items-center' : vertical ? 'items-start pb-5 last:pb-0' : 'min-w-16 flex-col',
      center && 'items-center text-center',
    ]"
    :aria-current="current ? 'step' : undefined"
  >
    <span
      v-if="!group.simple"
      aria-hidden="true"
      class="absolute overflow-hidden rounded-full bg-z-split group-last/step:hidden"
      :class="[
        ns.e('line'),
        vertical
          ? 'inset-s-3.75 top-10 bottom-2 w-0.5'
          : ['top-3.75 h-0.5 w-[calc(100%-var(--spacing)*12)]', center ? 'inset-s-[calc(50%+var(--spacing)*6)]' : 'inset-s-10'],
      ]"
    >
      <span
        class="block size-full rounded-full opacity-60 transition-[scale,background-color] duration-z-slow ease-z-enter motion-reduce:transition-none"
        :class="[
          vertical ? 'origin-top' : 'origin-left rtl:origin-right',
          !complete && (vertical ? 'scale-y-0' : 'scale-x-0'),
          (complete ? state : group.finishStatus) === 'success' ? 'bg-z-success' : 'bg-z-primary',
        ]"
      />
    </span>
    <span
      aria-hidden="true"
      class="inline-grid shrink-0 place-items-center font-emphasis tabular-nums transition-colors duration-z-base ease-z-enter motion-reduce:transition-none"
      :class="[ns.e('icon'), marker[state], group.simple ? 'size-5 rounded-z-sm text-z-sm' : 'size-8 rounded-z']"
    >
      <slot name="icon">
        <component :is="icon" v-if="icon" :size="16" />
        <Check v-else-if="state === 'success'" :size="16" />
        <X v-else-if="state === 'error'" :size="16" />
        <template v-else>
          {{ index + 1 }}
        </template>
      </slot>
    </span>
    <div class="min-w-0 wrap-anywhere" :class="[ns.e('content'), vertical && 'pt-1.5', !center && !group.simple && 'pe-3']">
      <div class="font-emphasis" :class="[ns.e('title'), text[state]]">
        <span class="sr-only">{{ locale.steps[state] }}</span>
        <slot name="title">
          {{ title }}
        </slot>
      </div>
      <div v-if="!group.simple && (description || $slots.description)" class="mt-0.5 text-z-sm leading-snug text-z-text-secondary" :class="ns.e('description')">
        <slot name="description">
          {{ description }}
        </slot>
      </div>
    </div>
    <ChevronRight v-if="group.simple" aria-hidden="true" class="ms-auto size-4 shrink-0 text-z-text-tertiary group-last/step:hidden" :class="ns.e('arrow')" />
  </li>
</template>
