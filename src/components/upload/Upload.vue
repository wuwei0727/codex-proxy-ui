<script setup lang="ts">
import type { UploadFile, UploadFiles, UploadProps } from './types'
import { CloudUpload, ImagePlus, Upload as UploadIcon } from '@lucide/vue'
import { useEventListener } from '@vueuse/core'
import { noop } from 'es-toolkit'
import { computed, shallowRef, useAttrs, useTemplateRef } from 'vue'
import { useLocale } from '../../locale/context'
import { useComponentSize } from '../../shared/composables/useComponentSize'
import { useFormDisabled } from '../../shared/composables/useFormDisabled'
import { useFormField } from '../../shared/composables/useFormField'
import { useNamespace } from '../../shared/composables/useNamespace'
import { getInputClasses } from '../../shared/styles/input'
import Button from '../button/Button.vue'
import UploadList from './components/UploadList.vue'
import { useUpload } from './composables/useUpload'
import { pictureColumns } from './styles/upload'
import { droppedFiles } from './utils/file'
import { uploadRequest } from './utils/request'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<UploadProps>(), {
  action: '#',
  method: 'post',
  data: () => ({}),
  name: 'file',
  accept: '',
  fileList: () => [],
  listType: 'text',
  httpRequest: uploadRequest,
  beforeUpload: noop,
  onChange: noop,
  onRemove: noop,
  onPreview: noop,
  onProgress: noop,
  onSuccess: noop,
  onError: noop,
  onExceed: noop,
  autoUpload: true,
  showFileList: true,
  disabled: undefined,
})
const emit = defineEmits<{ 'update:fileList': [files: UploadFiles] }>()
const slots = defineSlots<{
  default?: () => unknown
  trigger?: () => unknown
  tip?: () => unknown
  file?: (props: { file: UploadFile, index: number }) => unknown
}>()
const ns = useNamespace('upload')
const locale = useLocale()
const size = useComponentSize(() => undefined)
const disabled = useFormDisabled(props)
const { controlId, invalid, describedBy, required, ariaRequired, rootAttrs, controlAttrs, validate } = useFormField(useAttrs(), () => true)
const trigger = useTemplateRef<HTMLLabelElement>('trigger')
const dragging = shallowRef(false)
const pictureTile = computed(() => props.listType === 'picture-card' && !props.drag && !slots.trigger && !slots.default)
const { files, failure, exceeded, select, submit, abort, clearFiles, handleStart, handleRemove } = useUpload(props, files => emit('update:fileList', files), disabled, () => void validate('change'))

function choose(event: Event) {
  const target = event.currentTarget as HTMLInputElement
  const selected = Array.from(target.files ?? [])
  // 文件队列持有原始对象，清空输入以便再次选择同名文件。
  target.value = ''
  select(selected)
}

// 拖放和点击共用选择区域。即使禁用了拖放，也不让浏览器直接打开文件。
useEventListener(trigger, 'dragover', (event) => {
  event.preventDefault()
  dragging.value = props.drag && !disabled.value
})
useEventListener(trigger, 'dragleave', () => {
  dragging.value = false
})
useEventListener(trigger, 'drop', async (event) => {
  event.preventDefault()
  dragging.value = false
  if (!props.drag || disabled.value || !event.dataTransfer)
    return
  event.stopPropagation()
  select(await droppedFiles(event.dataTransfer, props.directory))
})

defineExpose({
  submit,
  abort,
  clearFiles,
  handleStart,
  handleRemove,
})
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="grid min-w-0 items-start gap-2.5"
    :class="[
      ns.b(), ns.m(size), ns.m(listType), ns.is('disabled', disabled), ns.is('invalid', invalid),
      ns.is('drag', drag), ns.is('dragging', dragging), pictureTile ? pictureColumns : 'grid-cols-1',
    ]"
  >
    <div class="flex min-w-0 flex-wrap items-center gap-2.5">
      <div
        class="relative flex min-w-0 items-center"
        :class="[
          ns.e('trigger'),
          drag
            ? ['w-full justify-center', getInputClasses(size, disabled, invalid, { open: dragging, focus: 'visible' })]
            : [
              'max-w-full rounded-z',
              invalid ? 'ring-2 ring-z-error' : 'has-focus-visible:ring-2 has-focus-visible:ring-z-control-outline',
              pictureTile && 'aspect-square w-full justify-center bg-z-fill-quaternary transition-colors duration-z-fast',
              pictureTile && !disabled && 'hover:bg-z-fill-tertiary',
            ],
          disabled && 'opacity-60',
        ]"
      >
        <!-- 让 label 接收指针，避免浏览器在文件输入上显示内置提示。Tab 和读屏仍由原生输入处理。 -->
        <div :id="`${controlId}-trigger`" inert class="contents">
          <slot v-if="slots.trigger" name="trigger" />
          <slot v-else>
            <span v-if="drag || pictureTile" class="flex flex-col items-center gap-2 text-center text-z-sm font-emphasis text-z-text-secondary" :class="drag && 'py-5'">
              <component :is="drag ? CloudUpload : ImagePlus" class="size-6 text-z-primary-text" aria-hidden="true" />
              {{ drag ? locale.upload.drop : locale.upload.choose }}
            </span>
            <Button v-else tag="span" :icon="UploadIcon" :disabled="disabled">
              {{ locale.upload.choose }}
            </Button>
          </slot>
        </div>
        <label ref="trigger" :for="controlId" class="absolute inset-0" :class="[ns.e('label'), disabled ? 'cursor-not-allowed' : 'cursor-pointer']">
          <input
            v-bind="controlAttrs"
            :id="controlId"
            type="file"
            :class="ns.e('input')"
            class="pointer-events-none sr-only"
            :name="name"
            :webkitdirectory="directory || undefined"
            :accept="accept"
            :multiple="multiple"
            :disabled="disabled"
            :required="required && !files.length"
            :aria-required="ariaRequired"
            :aria-invalid="invalid || undefined"
            :aria-labelledby="controlAttrs['aria-labelledby'] as string || (controlAttrs['aria-label'] ? undefined : `${controlId}-trigger`)"
            :aria-describedby="describedBy"
            @change="choose"
            @blur="validate('blur')"
          >
        </label>
      </div>
      <slot v-if="slots.trigger" />
    </div>
    <div v-if="slots.tip" class="col-span-full text-z-sm leading-5 wrap-anywhere text-z-text-tertiary" :class="[ns.e('tip'), pictureTile && 'order-last']">
      <slot name="tip" />
    </div>
    <div v-if="exceeded && limit && onExceed === noop" role="alert" class="col-span-full text-z-sm text-z-error-text" :class="[ns.e('error'), pictureTile && 'order-last']">
      {{ locale.upload.limit(limit) }}
    </div>
    <div v-if="failure && onError === noop" role="alert" class="col-span-full text-z-sm wrap-anywhere text-z-error-text" :class="[ns.e('error'), pictureTile && 'order-last']">
      {{ locale.upload.failedFile(failure) }}
    </div>
    <UploadList
      v-if="showFileList && files.length"
      :inline="pictureTile"
      :files="files"
      :disabled="disabled"
      :previewable="onPreview !== noop"
      :list-type="listType"
      :crossorigin="crossorigin"
      @preview="onPreview"
      @remove="handleRemove"
      @abort="abort"
    >
      <template v-if="slots.file" #file="scope">
        <slot name="file" v-bind="scope" />
      </template>
    </UploadList>
  </div>
</template>
