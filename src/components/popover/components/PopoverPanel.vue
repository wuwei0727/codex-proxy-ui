<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { PopoverPanelState } from '../context'
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import { useNamespace } from '../../../shared/composables/useNamespace'
import { usePopoverPosition } from '../composables/usePopoverPosition'

const props = defineProps<{ state: PopoverPanelState, container?: HTMLElement }>()
const ns = useNamespace('popover')
const owner = computed(() => props.state.owner)
const options = computed(() => owner.value?.options)
const open = computed(() => !!owner.value?.open)
const panel = useTemplateRef<HTMLElement>('panel')
const { placement, style, arrowStyle, arrowEdge, updatePopoverPosition } = usePopoverPosition(owner, panel)
onMounted(() => {
  if (panel.value)
    props.state.connect(panel.value, updatePopoverPosition)
})
useEventListener(panel, ['mouseenter', 'focusin'], (event) => {
  if (options.value?.enterable || event.type === 'focusin')
    owner.value?.hoverEnter(event)
  else
    owner.value?.hoverLeave(event)
})
useEventListener(panel, ['mouseleave', 'focusout'], event => owner.value?.hoverLeave(event))
const leavePosition = shallowRef<CSSProperties>()
const motion = computed(() => options.value?.animatePosition
  ? 'transition-[left,top] duration-z-base ease-z-enter'
  : undefined)
const surface = computed(() => {
  const value = options.value?.arrowSurfaceClass
  return typeof value === 'string'
    ? value
    : value?.[arrowEdge.value] ?? 'bg-inherit'
})

function prepareEnter() {
  leavePosition.value = undefined
  owner.value?.beforeEnter()
}

function freezeLeavePosition(element: Element) {
  const rect = element.getBoundingClientRect()
  // 退场时外部锚点可能被清空或移除，冻结实际坐标后只做透明度过渡。
  leavePosition.value = {
    positionAnchor: 'none',
    positionVisibility: 'always',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    translate: 'none',
    transform: 'none',
    transitionProperty: 'opacity',
  }
}

function finishLeave() {
  if (open.value)
    return
  leavePosition.value = undefined
  owner.value?.closed()
}
</script>

<template>
  <!-- 空闲面板回到脱离文档的容器，保留 Vue 实例、面板节点和定位逻辑。 -->
  <Teleport :to="options?.appendTo ?? container" :disabled="options?.teleported === false">
    <Transition
      :name="options?.transition"
      appear
      persisted
      @before-enter="prepareEnter"
      @enter="updatePopoverPosition"
      @after-enter="open && owner?.opened()"
      @before-leave="freezeLeavePosition"
      @after-leave="finishLeave"
    >
      <div
        v-show="open"
        :id="owner?.id"
        ref="panel"
        :inert="!open"
        :role="options?.role"
        :aria-label="owner?.ariaLabel"
        data-z-overlay
        :data-z-placement="placement"
        :class="[ns.e('panel'), options?.popperClass, ns.is('open', open), motion]"
        :style="[style, { zIndex: owner?.zIndex }, leavePosition, options?.popperStyle]"
      >
        <span
          v-if="options?.showArrow !== false"
          :class="[ns.e('arrow'), surface, motion]"
          :style="arrowStyle"
        />
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>
