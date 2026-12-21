import type { UploadFiles, UploadRequestHandler, UploadRequestOptions, UploadUserFile } from '../types'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { ZForm, ZFormItem } from '../../form'
import { genFileId, ZUpload } from '../index'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function choose(input: HTMLInputElement, ...files: File[]) {
  Object.defineProperty(input, 'files', { configurable: true, value: files })
  input.dispatchEvent(new Event('change', { bubbles: true }))
  return flushPromises()
}

function progress(percent: number) {
  return Object.assign(new ProgressEvent('progress'), { percent })
}

it('uses the native picker, preserves the raw file and lets the host replace a single manual selection', async () => {
  const packages = ref<UploadFiles>([])
  const request = vi.fn()
  const onChange = vi.fn()
  const wrapper = mount({
    components: { ZForm, ZFormItem, ZUpload },
    setup: () => ({ packages, request, onChange }),
    template: `
      <ZForm>
        <ZFormItem label="Package" required>
          <ZUpload :file-list="packages" :auto-upload="false" :show-file-list="false" accept=".tar.gz,.tgz"
            :http-request="request" :on-change="onChange" @update:file-list="packages = $event.slice(-1)">
            {{ packages[0]?.name ?? 'Browse' }}
          </ZUpload>
        </ZFormItem>
      </ZForm>`,
  })
  await nextTick()
  const input = wrapper.get('input[type=file]').element as HTMLInputElement
  expect(wrapper.get('label').attributes('for')).toBe(input.id)
  expect(input.accept).toBe('.tar.gz,.tgz')
  expect(input.multiple).toBe(false)
  expect(input.required).toBe(true)
  const first = new File(['first'], 'one.tar.gz')
  await choose(input, first)
  expect(packages.value[0]?.raw).toBe(first)
  expect(input.required).toBe(false)
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ raw: first, status: 'ready' }), packages.value)
  const second = new File(['second'], 'two.tgz')
  await choose(input, second)
  expect(packages.value).toHaveLength(1)
  expect(packages.value[0]?.raw).toBe(second)
  expect(wrapper.text()).toContain(second.name)
  expect(wrapper.find('ul').exists()).toBe(false)
  expect(request).not.toHaveBeenCalled()
})

it('applies the limit to a whole drop, supports replacing via the exposed API and respects form disabled state', async () => {
  const onExceed = vi.fn()
  const disabled = ref(true)
  const wrapper = mount({
    components: { ZUpload, ZForm },
    setup: () => ({ disabled, onExceed }),
    template: '<ZForm :disabled="disabled"><ZUpload class="files" drag multiple :auto-upload="false" :limit="2" :on-exceed="onExceed" /></ZForm>',
  })
  const input = wrapper.get('input')
  const upload = wrapper.getComponent(ZUpload)
  const files = [
    new File([], 'a'),
    new File([], 'b'),
  ]
  const drop = async () => {
    const trigger = upload.get('.z-upload__trigger .z-upload__label')
    await trigger.trigger('dragover', {
      dataTransfer: { files },
    })
    expect(upload.classes('is-dragging')).toBe(!disabled.value)
    await trigger.trigger('drop', {
      dataTransfer: { files },
    })
    await flushPromises()
    expect(upload.classes('is-dragging')).toBe(false)
  }
  expect(input.element.disabled).toBe(true)
  expect(wrapper.get('.z-upload.files.is-disabled .z-upload__input').element).toBe(input.element)
  await drop()
  expect(wrapper.find('li').exists()).toBe(false)
  disabled.value = false
  await nextTick()
  expect(upload.classes('is-disabled')).toBe(false)
  await drop()
  expect(wrapper.findAll('li')).toHaveLength(2)
  await drop()
  expect(onExceed).toHaveBeenCalledWith(files, expect.arrayContaining([
    expect.objectContaining({ name: 'a' }),
  ]))
  expect(wrapper.findAll('li')).toHaveLength(2)
  upload.vm.clearFiles(['ready'])
  const raw = Object.assign(new File([], 'c'), {
    uid: genFileId(),
  })
  upload.vm.handleStart(raw)
  await nextTick()
  expect(wrapper.get('li').text()).toBe('c')
  await upload.vm.handleRemove(raw)
  expect(wrapper.find('li').exists()).toBe(false)
})

it('submits once per ready file with transformed payloads, progress and independent success and failure', async () => {
  const requests: UploadRequestOptions[] = []
  const httpRequest: UploadRequestHandler = (options) => {
    requests.push(options)
    return new XMLHttpRequest()
  }
  const onError = vi.fn()
  const onSuccess = vi.fn()
  const onProgress = vi.fn()
  const onChange = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      multiple: true,
      autoUpload: false,
      httpRequest,
      onError,
      onSuccess,
      onProgress,
      onChange,
      beforeUpload: () => new Blob(['compressed']),
      data: async file => ({
        bytes: String(file.size),
      }),
    },
  })
  await choose(wrapper.get('input').element, new File(['a'], 'a.txt'), new File(['b'], 'b.txt'))
  expect(requests).toHaveLength(0)
  wrapper.vm.submit()
  wrapper.vm.submit()
  await flushPromises()
  expect(requests).toHaveLength(2)
  const first = requests[0]!
  expect(first).toMatchObject({
    action: '#',
    method: 'post',
    filename: 'file',
    withCredentials: false,
    data: { bytes: '10' },
  })
  expect(first.file.name).toBe('a.txt')
  expect(first.file.uid).toBe(onChange.mock.calls[0]![0].uid)
  first.onProgress(progress(46.5))
  await nextTick()
  expect(onProgress).toHaveBeenCalledOnce()
  expect(wrapper.get('.z-upload__item.is-uploading [role=progressbar]').attributes('aria-valuenow')).toBe('47')
  first.onSuccess({ id: 7 })
  requests[1]!.onError(Object.assign(new Error('failure'), { status: 400, method: 'post', url: '#' }))
  await flushPromises()
  expect(onSuccess).toHaveBeenCalledWith({ id: 7 }, expect.objectContaining({
    status: 'success',
    response: { id: 7 },
  }), expect.any(Array))
  expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.objectContaining({ status: 'fail', name: 'b.txt' }), [
    expect.objectContaining({ name: 'a.txt' }),
  ])
  expect(onChange.mock.calls.map(([file]) => file.status)).toEqual(['ready', 'ready', 'success', 'fail'])
  expect(wrapper.findAll('li')).toHaveLength(1)
  expect(wrapper.get('.z-upload__item.is-success .z-upload__name').text()).toBe('a.txt')
  wrapper.vm.submit()
  await flushPromises()
  expect(requests).toHaveLength(2)
})

it('lets async hooks veto removal or upload, and cancels pending preparation when cleared', async () => {
  const httpRequest = vi.fn()
  const onRemove = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      autoUpload: false,
      beforeRemove: async () => false,
      beforeUpload: async () => false,
      httpRequest,
      onRemove,
    },
  })
  const input = wrapper.get('input').element
  await choose(input, new File([], 'blocked'))
  await wrapper.get('button[aria-label^="Remove"]').trigger('click')
  await flushPromises()
  expect(wrapper.get('li').text()).toBe('blocked')
  await wrapper.setProps({
    beforeRemove: async () => true,
  })
  wrapper.vm.submit()
  await flushPromises()
  expect(onRemove).toHaveBeenCalledOnce()
  expect(wrapper.find('li').exists()).toBe(false)
  let finish!: (result: boolean) => void
  const check = new Promise<boolean>((resolve) => {
    finish = resolve
  })
  await wrapper.setProps({
    autoUpload: true,
    beforeUpload: () => check,
  })
  await choose(input, new File([], 'pending'))
  wrapper.vm.clearFiles()
  finish(true)
  await flushPromises()
  expect(httpRequest).not.toHaveBeenCalled()
  expect(wrapper.find('li').exists()).toBe(false)
})

it('isolates late callbacks from cancelled requests, controlled removals and unmount', async () => {
  const pending: { options: UploadRequestOptions, abort: ReturnType<typeof vi.fn> }[] = []
  const onSuccess = vi.fn()
  const onError = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      multiple: true,
      onSuccess,
      onError,
      httpRequest(options) {
        const abort = vi.fn()
        pending.push({ options, abort })
        return Object.assign(new XMLHttpRequest(), { abort })
      },
    },
  })
  await choose(wrapper.get('input').element, new File([], 'a'), new File([], 'b'))
  await wrapper.get('button[aria-label="Cancel upload of a"]').trigger('click')
  expect(pending[0]!.abort).toHaveBeenCalledOnce()
  expect(pending[1]!.abort).not.toHaveBeenCalled()
  wrapper.vm.submit()
  await flushPromises()
  expect(pending).toHaveLength(3)
  pending[0]!.options.onSuccess('late')
  const list = wrapper.emitted<[UploadFiles]>('update:fileList')!.at(-1)![0]
  await wrapper.setProps({
    fileList: list.slice(1),
  })
  expect(pending[2]!.abort).toHaveBeenCalledOnce()
  wrapper.unmount()
  expect(pending[1]!.abort).toHaveBeenCalledOnce()
  for (const { options } of pending)
    options.onSuccess('late')
  expect(onSuccess).not.toHaveBeenCalled()
  expect(onError).not.toHaveBeenCalled()
})

it('handles promise results and only settles a request once', async () => {
  const onSuccess = vi.fn()
  const onError = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      multiple: true,
      onError,
      onSuccess,
      async httpRequest({ file, onSuccess }) {
        if (file.name === 'fail')
          throw new Error('rejected')
        if (file.name === 'callback')
          onSuccess(file.name)
        return 'resolved'
      },
    },
  })
  await choose(wrapper.get('input').element, ...['callback', 'promise', 'fail'].map(name => new File([], name)))
  expect(onSuccess.mock.calls.map(([response]) => response)).toEqual(['callback', 'resolved'])
  expect(onError).toHaveBeenCalledOnce()
})

it('previews image lists and releases only component-created object URLs', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:local')
  const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  const onPreview = vi.fn()
  const fileList: UploadUserFile[] = [
    { name: 'external', url: 'blob:external' },
  ]
  const wrapper = mount(ZUpload, {
    props: {
      fileList,
      autoUpload: false,
      listType: 'picture-card',
      crossorigin: 'anonymous',
      onPreview,
    },
  })
  await choose(wrapper.get('input').element, new File([], 'local.png'))
  expect(wrapper.findAll('img').map(img => img.attributes('src'))).toEqual(['blob:external', 'blob:local'])
  expect(wrapper.get('img').attributes('crossorigin')).toBe('anonymous')
  await wrapper.get('li button').trigger('click')
  expect(onPreview).toHaveBeenCalledWith(expect.objectContaining({ name: 'external', status: 'success' }))
  wrapper.vm.clearFiles()
  await nextTick()
  expect(revoke.mock.calls).toEqual([
    ['blob:local'],
  ])
})

it('卸载后丢弃刚返回的目录批次，不再读取子文件和下一批', async () => {
  const readEntries = vi.fn<(resolve: (items: unknown[]) => void) => void>()
  const file = vi.fn()
  const folder = {
    isDirectory: true,
    createReader: () => ({ readEntries }),
  }
  const wrapper = mount(ZUpload, {
    props: { directory: true, drag: true },
  })
  await nextTick()
  await wrapper.get('label').trigger('drop', {
    dataTransfer: {
      files: [],
      items: [
        {
          webkitGetAsEntry: () => folder,
        },
      ],
    },
  })
  expect(readEntries).toHaveBeenCalledOnce()
  wrapper.unmount()
  readEntries.mock.calls[0]![0]([
    { isFile: true, file },
  ])
  await flushPromises()
  expect(readEntries).toHaveBeenCalledOnce()
  expect(file).not.toHaveBeenCalled()
  expect(wrapper.emitted('update:fileList')).toBeUndefined()
})

it('自定义请求返回前若同步清空队列，仍会中止请求', async () => {
  const abort = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      httpRequest: (options: UploadRequestOptions) => {
        options.onProgress(progress(1))
        return Object.assign(new XMLHttpRequest(), { abort })
      },
      onProgress: () => wrapper.vm.clearFiles(),
    },
  })
  await choose(wrapper.get('input').element, new File([], 'remove'))
  expect(abort).toHaveBeenCalledOnce()
  expect(wrapper.find('li').exists()).toBe(false)
})

it('reads every directory batch and keeps relative paths for nested files', async () => {
  const entry = (path: string) => ({
    isFile: true,
    fullPath: path,
    file: (resolve: (file: File) => void) => resolve(new File([], path.split('/').at(-1)!)),
  })
  function folder(...entries: unknown[]) {
    return {
      isDirectory: true,
      createReader: () => ({
        readEntries: (resolve: (files: unknown[]) => void) => resolve(entries.splice(0, 1)),
      }),
    }
  }
  const wrapper = mount(ZUpload, {
    props: {
      directory: true,
      multiple: true,
      drag: true,
      autoUpload: false,
    },
  })
  const input = wrapper.get('input')
  expect(input.attributes()).toHaveProperty('webkitdirectory')
  const trigger = wrapper.get('label')
  await trigger.trigger('dragover')
  await trigger.trigger('drop', {
    dataTransfer: {
      files: [],
      items: [
        {
          webkitGetAsEntry: () => folder(entry('/docs/a'), folder(entry('/docs/sub/b'))),
        },
      ],
    },
  })
  await flushPromises()
  const list = wrapper.emitted<[UploadFiles]>('update:fileList')!.at(-1)![0]
  expect(list.map(file => file.raw?.webkitRelativePath)).toEqual(['docs/a', 'docs/sub/b'])
})

it('sends multipart data and reports HTTP responses and native progress through the default transport', async () => {
  const send = vi.spyOn(XMLHttpRequest.prototype, 'send').mockImplementation(() => {})
  const open = vi.spyOn(XMLHttpRequest.prototype, 'open')
  const headers = vi.spyOn(XMLHttpRequest.prototype, 'setRequestHeader')
  const onError = vi.fn()
  const onSuccess = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      action: '/attachments',
      name: 'attachment',
      method: 'PUT',
      withCredentials: true,
      headers: { 'X-Count': 3, 'X-Empty': null },
      data: {
        tags: ['alpha', 'beta'],
        preview: [
          new File(['thumb'], 'original.txt'),
          'preview.txt',
        ],
      },
      onError,
      onSuccess,
    },
  })
  const input = wrapper.get('input').element
  await choose(input, new File(['first'], 'one.txt'))
  expect(open).toHaveBeenCalledWith('PUT', '/attachments', true)
  expect(headers.mock.calls).toEqual([
    ['X-Count', '3'],
  ])
  const body = send.mock.calls[0]![0] as FormData
  expect(body.getAll('tags')).toEqual(['alpha', 'beta'])
  expect((body.get('preview') as File).name).toBe('preview.txt')
  expect((body.get('attachment') as File).name).toBe('one.txt')
  const xhr = send.mock.instances[0] as XMLHttpRequest
  expect(xhr.withCredentials).toBe(true)
  xhr.upload.dispatchEvent(new ProgressEvent('progress', { loaded: 2, total: 5 }))
  await nextTick()
  expect(wrapper.get('[role=progressbar]').attributes('aria-valuenow')).toBe('40')
  Object.defineProperties(xhr, {
    status: { value: 201 },
    responseText: { value: '{"ok":true}' },
  })
  xhr.dispatchEvent(new Event('load'))
  expect(onSuccess).toHaveBeenCalledWith({ ok: true }, expect.objectContaining({ status: 'success' }), expect.any(Array))
  await choose(input, new File([], 'two.txt'))
  const failed = send.mock.instances[1] as XMLHttpRequest
  Object.defineProperties(failed, {
    status: { value: 413 },
    responseText: { value: 'too large' },
  })
  failed.dispatchEvent(new Event('load'))
  expect(onError).toHaveBeenCalledWith(
    expect.objectContaining({
      message: 'too large',
      status: 413,
      method: 'PUT',
      url: '/attachments',
    }),
    expect.objectContaining({ status: 'fail' }),
    [
      expect.objectContaining({ name: 'one.txt' }),
    ],
  )
})

it('keeps a bound queue in sync across progress, cancellation and resubmission', async () => {
  const files = ref<UploadUserFile[]>([])
  const progressEvents: UploadRequestOptions[] = []
  const finishes: ((response: string) => void)[] = []
  const httpRequest: UploadRequestHandler = (options) => {
    progressEvents.push(options)
    return new Promise<string>(resolve => finishes.push(resolve))
  }
  const onSuccess = vi.fn()
  const wrapper = mount({
    components: { ZUpload },
    setup: () => ({ files, httpRequest, onSuccess }),
    template: '<ZUpload v-model:file-list="files" :http-request="httpRequest" :on-success="onSuccess" />',
  })
  const upload = wrapper.getComponent(ZUpload)
  await choose(wrapper.get('input').element, new File(['test'], 'bound.txt'))
  progressEvents[0]!.onProgress(progress(42))
  await nextTick()
  expect(files.value[0]).toMatchObject({ status: 'uploading', percentage: 42 })
  upload.vm.abort()
  await nextTick()
  expect(files.value[0]).toMatchObject({ status: 'ready', percentage: 0 })
  upload.vm.submit()
  await flushPromises()
  finishes[0]!('old')
  await flushPromises()
  expect(onSuccess).not.toHaveBeenCalled()
  finishes[1]!('new')
  await flushPromises()
  expect(onSuccess).toHaveBeenCalledOnce()
  expect(files.value[0]).toMatchObject({ response: 'new', status: 'success', percentage: 100 })
})

it('restores interrupted uploads without resetting unrelated rows or accepting old callbacks', async () => {
  const visible = ref(true)
  const files = ref<UploadUserFile[]>([
    {
      name: 'external',
      status: 'uploading',
      percentage: 11,
      uid: 1,
    },
  ])
  const requests: UploadRequestOptions[] = []
  const abort = vi.fn()
  const httpRequest: UploadRequestHandler = (options) => {
    requests.push(options)
    return Object.assign(new XMLHttpRequest(), { abort })
  }
  const wrapper = mount({
    components: { ZUpload },
    setup: () => ({ files, httpRequest, visible }),
    template: '<ZUpload v-if="visible" v-model:file-list="files" :http-request="httpRequest" />',
  })
  await choose(wrapper.get('input').element, new File(['test'], 'bound.txt'))
  requests[0]!.onProgress(progress(42))
  await nextTick()
  expect(files.value[1]).toMatchObject({ status: 'uploading', percentage: 42 })
  visible.value = false
  await nextTick()
  expect(abort).toHaveBeenCalledOnce()
  visible.value = true
  await nextTick()
  expect(files.value[0]).toMatchObject({ status: 'uploading', percentage: 11 })
  expect(files.value[1]).toMatchObject({ status: 'ready', percentage: 0 })
  wrapper.getComponent(ZUpload).vm.submit()
  await flushPromises()
  expect(requests).toHaveLength(2)
  requests[0]!.onSuccess('late')
  expect(files.value[1]?.status).toBe('uploading')
  requests[1]!.onSuccess('retry')
  expect(files.value[1]).toMatchObject({ status: 'success', response: 'retry' })
  files.value = []
  visible.value = false
  await nextTick()
  expect(files.value).toEqual([])
})

it('does not dispatch a request after the owner clears the uploading row synchronously', async () => {
  const httpRequest = vi.fn()
  const wrapper = mount(ZUpload, {
    props: {
      'httpRequest': httpRequest,
      'onUpdate:fileList': (files: UploadFiles) => {
        if (files[0]?.status === 'uploading')
          wrapper.vm.clearFiles()
      },
    },
  })
  await choose(wrapper.get('input').element, new File([], 'removed'))
  expect(httpRequest).not.toHaveBeenCalled()
  expect(wrapper.find('li').exists()).toBe(false)
})
