<script setup lang="ts">
import type { UploadFile, UploadFiles, UploadProps } from '../types'
import { CircleCheck, FileText, Square, Trash2 } from '@lucide/vue'
import { computed } from 'vue'
import { useLocale } from '../../../locale/context'
import { useNamespace } from '../../../shared/composables/useNamespace'
import IconButton from '../../icon-button/IconButton.vue'
import Progress from '../../progress/Progress.vue'
import { pictureActions, pictureButton, pictureColumns } from '../styles/upload'

const props = defineProps<{
  files: UploadFiles
  disabled: boolean
  inline: boolean
  previewable: boolean
  listType: UploadProps['listType']
  crossorigin?: UploadProps['crossorigin']
}>()
const emit = defineEmits<{
  preview: [file: UploadFile]
  abort: [file: UploadFile]
  remove: [file: UploadFile]
}>()
defineSlots<{ file?: (props: { file: UploadFile, index: number }) => unknown }>()
const ns = useNamespace('upload')
const locale = useLocale()
const cards = computed(() => props.listType === 'picture-card')
</script>

<template>
  <ul
    class="m-0 list-none p-0 text-z-sm text-z-text"
    :class="[ns.e('list'), inline ? 'contents' : cards ? ['grid gap-2.5', pictureColumns] : 'grid grid-cols-1 gap-2']"
    aria-live="polite"
  >
    <li v-for="(file, index) in files" :key="file.uid" class="min-w-0" :class="[ns.e('item'), ns.is(file.status, true)]">
      <slot name="file" :file="file" :index="index">
        <div
          class="relative flex min-w-0 items-center rounded-z bg-z-fill-quaternary"
          :class="cards ? 'group/card aspect-square justify-center overflow-hidden' : 'gap-2 py-1.5 ps-3 pe-1.5'"
        >
          <img
            v-if="listType !== 'text' && file.url"
            :src="file.url"
            :crossorigin="crossorigin"
            :alt="cards ? file.name : ''"
            class="object-cover"
            :class="[ns.e('thumbnail'), cards ? 'absolute inset-0 size-full' : 'size-12 shrink-0 rounded-z-sm']"
          >
          <span v-else class="grid shrink-0 place-items-center text-z-text-secondary">
            <FileText aria-hidden="true" :class="cards ? 'size-6' : 'size-4'" />
            <span v-if="cards" class="sr-only">{{ file.name }}</span>
          </span>
          <button
            v-if="cards && previewable"
            :class="ns.e('preview')"
            type="button"
            :aria-label="`${locale.image.preview} ${file.name}`"
            class="absolute inset-0 cursor-zoom-in rounded-z border-0 bg-transparent p-0 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-z-control-outline"
            @click="emit('preview', file)"
          />
          <div v-if="!cards" class="min-w-0 flex-1">
            <button
              v-if="previewable"
              :class="[ns.e('name'), ns.e('preview')]"
              type="button"
              class="block max-w-full cursor-pointer truncate rounded-z-sm border-0 bg-transparent p-0 text-z-primary-text outline-none hover:text-z-primary-text-hover focus-visible:ring-2 focus-visible:ring-z-control-outline"
              @click="emit('preview', file)"
            >
              {{ file.name }}
            </button>
            <span v-else class="block truncate" :class="ns.e('name')">{{ file.name }}</span>
          </div>
          <span v-if="file.status === 'success'" :class="cards ? 'sr-only' : 'shrink-0 text-z-success-text'">
            <CircleCheck v-if="!cards" class="size-4" aria-hidden="true" />
            <span class="sr-only">{{ locale.upload.success }}</span>
          </span>
          <span
            v-else-if="file.status === 'fail'"
            class="shrink-0 text-z-xs text-z-error-text"
            :class="cards && 'absolute bottom-2 rounded-z bg-z-bg-elevated px-2 py-1'"
          >
            {{ locale.upload.fail }}
          </span>
          <div class="flex shrink-0 items-center" :class="[ns.e('actions'), cards ? pictureActions : 'gap-2']">
            <div v-if="file.status === 'uploading'" class="grid place-items-center">
              <IconButton
                text
                size="small"
                class="col-start-1 row-start-1"
                :class="[ns.e('abort'), cards && pictureButton]"
                :disabled="disabled"
                :aria-label="locale.upload.cancel(file.name)"
                @click="emit('abort', file)"
              >
                <Square class="size-2 fill-current text-z-primary" aria-hidden="true" />
              </IconButton>
              <Progress
                :class="ns.e('progress')"
                class="pointer-events-none col-start-1 row-start-1"
                type="circle" :width="18" :stroke-width="2"
                :percentage="file.percentage ?? 0" :show-text="false" :aria-label="file.name"
              />
            </div>
            <IconButton
              text
              size="small"
              :class="[ns.e('remove'), cards && pictureButton]"
              :disabled="disabled"
              :aria-label="locale.upload.remove(file.name)"
              :icon="Trash2"
              @click="emit('remove', file)"
            />
          </div>
        </div>
      </slot>
    </li>
  </ul>
</template>
