import type { Ref } from 'vue'
import type { UploadFile, UploadFiles, UploadProps, UploadRawFile, UploadStatus, UploadUserFile } from '../types'
import { clamp } from 'es-toolkit'
import { markRaw, nextTick, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { genFileId } from '../utils/file'

interface UploadTask {
  request?: XMLHttpRequest
  cancelled?: boolean
}

// v-model 中的文件可能比上传组件存活得更久。只恢复旧实例创建的预览和中断的请求。
const released = new WeakMap<UploadRawFile, { uid: number, url?: string, interrupted: boolean }>()

type Options = UploadProps & Required<Pick<UploadProps, 'fileList' | 'listType' | 'action' | 'method' | 'name' | 'httpRequest' | 'data'>>

function toUploadFile(file: UploadUserFile): UploadFile {
  return { ...file, uid: file.uid ?? genFileId(), status: file.status ?? 'success' }
}

export function useUpload(
  props: Options,
  publish: (files: UploadFiles) => void,
  disabled: Readonly<Ref<boolean>>,
  validate: () => void,
) {
  const files = shallowRef(props.fileList.map(toUploadFile))
  const failure = shallowRef<string>()
  const exceeded = shallowRef(false)
  const pending = new Map<number, UploadTask>()
  const objectUrls = new Set<string>()
  let disposed = false

  function stop(uid: number) {
    const task = pending.get(uid)
    if (!task)
      return
    pending.delete(uid)
    task.cancelled = true
    task.request?.abort()
  }

  function normalize(file: UploadUserFile): UploadFile {
    const item = toUploadFile(file)
    if (!disposed && props.listType !== 'text' && !item.url && item.raw) {
      item.url = URL.createObjectURL(item.raw)
      objectUrls.add(item.url)
    }
    return item
  }

  onBeforeUnmount(() => {
    disposed = true
    for (const { raw, uid, url, status } of files.value) {
      const preview = url && objectUrls.has(url)
        ? url
        : undefined
      const interrupted = status === 'uploading' && pending.has(uid)
      if (raw && (preview || interrupted))
        released.set(raw, { uid, url: preview, interrupted })
    }
    pending.forEach((_, uid) => stop(uid))
    objectUrls.forEach(url => URL.revokeObjectURL(url))
  })

  function syncList(list: UploadUserFile[]) {
    let restored = false
    const next = list.map((file) => {
      const previous = file.raw && released.get(file.raw)
      if (!file.raw || !previous || previous.uid !== file.uid)
        return normalize(file)
      released.delete(file.raw)
      const reset = previous.interrupted && file.status === 'uploading'
      const expired = previous.url && previous.url === file.url
      if (!reset && !expired)
        return normalize(file)
      restored = true
      return normalize({
        ...file,
        ...reset && { status: 'ready' as const, percentage: 0 },
        ...expired && { url: undefined },
      })
    })
    // 外部移除或替换文件时，旧请求不能回写同一行。
    if (pending.size) {
      const current = new Map(next.map(item => [item.uid, item.raw]))
      for (const file of files.value) {
        if (pending.has(file.uid) && current.get(file.uid) !== file.raw)
          stop(file.uid)
      }
    }
    files.value = next
    if (restored)
      publish(next)
  }

  // 服务端渲染不会执行卸载钩子。本地预览等到客户端挂载后再创建。
  onMounted(() => {
    if (files.value.some(file => file.raw))
      syncList(files.value)
  })
  watch(() => props.fileList, syncList, { deep: 1 })

  watch(() => props.listType, () => {
    if (props.listType !== 'text')
      update(files.value.map(normalize))
  })

  watch(files, (next) => {
    if (!objectUrls.size)
      return
    const retained = new Set(next.map(file => file.url))
    for (const url of objectUrls) {
      if (!retained.has(url)) {
        URL.revokeObjectURL(url)
        objectUrls.delete(url)
      }
    }
  })

  function update(next: UploadFiles) {
    files.value = next
    publish(next)
  }

  function patch(file: UploadFile, changes: Partial<UploadFile>) {
    const next = files.value.slice()
    const index = next.findIndex(item => item.uid === file.uid)
    const updated = {
      ...next[index]!,
      ...changes,
    }
    next[index] = updated
    update(next)
    return updated
  }

  function abort(target?: UploadFile) {
    for (const file of files.value) {
      if (!pending.has(file.uid) || (target && target.uid !== file.uid))
        continue
      stop(file.uid)
      patch(file, { status: 'ready', percentage: 0 })
    }
  }

  function clearFiles(statuses?: UploadStatus[]) {
    const remaining = files.value.filter((file) => {
      if (statuses && !statuses.includes(file.status))
        return true
      stop(file.uid)
      return false
    })
    exceeded.value = false
    failure.value = undefined
    update(remaining)
  }

  async function handleRemove(target: UploadFile | UploadRawFile) {
    const original = files.value.find(item => item.uid === target.uid)
    if (!original)
      return
    try {
      if (props.beforeRemove && await props.beforeRemove(original, files.value) === false)
        return
    }
    catch {
      return
    }
    const file = files.value.find(item => item.uid === target.uid && item.raw === original.raw)
    if (!file || disposed)
      return
    stop(file.uid)
    exceeded.value = false
    update(files.value.filter(item => item.uid !== file.uid))
    props.onRemove?.(file, files.value)
    validate()
  }

  function changed(file: UploadFile) {
    void nextTick(() => {
      if (!disposed)
        props.onChange?.(file, files.value)
    })
  }

  async function upload(file: UploadFile) {
    const { uid, raw } = file
    if (disposed || disabled.value || !raw || pending.has(uid) || file.status !== 'ready')
      return
    const task: UploadTask = {}
    pending.set(uid, task)
    const current = () => pending.get(uid) === task

    let body = raw
    let data
    try {
      const prepared = await props.beforeUpload?.(raw)
      if (!current())
        return
      if (prepared === false) {
        pending.delete(uid)
        await handleRemove(file)
        return
      }
      if (prepared instanceof Blob) {
        const replacement = prepared instanceof File
          ? prepared
          : new File([prepared], raw.name, { type: raw.type })
        body = Object.assign(replacement, { uid })
      }
      data = await (typeof props.data === 'function'
        ? props.data(body)
        : props.data)
    }
    catch {
      if (current()) {
        pending.delete(uid)
        await handleRemove(file)
      }
      return
    }
    if (!current())
      return
    patch(file, { status: 'uploading', percentage: 0 })
    if (!current())
      return

    function onSuccess(response: unknown) {
      if (!current())
        return
      pending.delete(uid)
      const done = patch(file, { status: 'success', percentage: 100, response })
      props.onSuccess?.(response, done, files.value)
      changed(done)
    }

    function onError(error: unknown) {
      if (!current())
        return
      pending.delete(uid)
      const failed: UploadFile = {
        ...files.value.find(item => item.uid === uid)!,
        status: 'fail',
      }
      failure.value = failed.name
      update(files.value.filter(item => item.uid !== uid))
      props.onError?.(error instanceof Error
        ? error
        : new Error(String(error)), failed, files.value)
      changed(failed)
    }

    try {
      const result = props.httpRequest({
        file: body,
        filename: props.name,
        action: props.action,
        method: props.method,
        headers: props.headers ?? {},
        data,
        withCredentials: !!props.withCredentials,
        onProgress(event) {
          if (!current())
            return
          const percentage = Number.isFinite(event.percent)
            ? clamp(Math.round(event.percent), 0, 100)
            : 0
          const active = patch(file, { percentage })
          props.onProgress?.(event, active, files.value)
        },
        onSuccess,
        onError,
      })
      if (result instanceof Promise)
        void result.then(onSuccess, onError)
      else if (task.cancelled)
        result.abort()
      else
        task.request = result
    }
    catch (error) {
      onError(error)
    }
  }

  function submit() {
    for (const file of files.value)
      void upload(file)
  }

  function handleStart(raw: UploadRawFile) {
    raw.uid ??= genFileId()
    const file = normalize({
      uid: raw.uid,
      name: raw.name,
      size: raw.size,
      raw: markRaw(raw),
      status: 'ready',
      percentage: 0,
    })
    failure.value = undefined
    exceeded.value = false
    update([...files.value, file])
    changed(file)
    validate()
    return file
  }

  function select(input: File[]) {
    if (disposed || disabled.value || !input.length)
      return
    if (props.limit && files.value.length + input.length > props.limit) {
      exceeded.value = true
      props.onExceed?.(input, files.value)
      return
    }
    const selected = props.multiple
      ? input
      : input.slice(0, 1)
    for (const raw of selected) {
      const file = handleStart(Object.assign(raw, {
        uid: genFileId(),
      }))
      if (props.autoUpload)
        void upload(file)
    }
  }

  return {
    files,
    failure,
    exceeded,
    select,
    submit,
    abort,
    clearFiles,
    handleStart,
    handleRemove,
  }
}
