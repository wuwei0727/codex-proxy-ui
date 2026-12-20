import type { UploadRequestOptions } from '../types'

export class UploadAjaxError extends Error {
  name = 'UploadAjaxError'
  constructor(message: string, public status: number, public method: string, public url: string) {
    super(message)
  }
}

function responseBody(xhr: XMLHttpRequest): unknown {
  const text = xhr.responseText || xhr.response
  try {
    return JSON.parse(text)
  }
  catch {
    return text
  }
}

export function uploadRequest(options: UploadRequestOptions) {
  const body = new FormData()
  for (const [name, value] of Object.entries(options.data)) {
    if (!Array.isArray(value))
      body.append(name, value)
    else if (value[0] instanceof Blob && value.length === 2)
      body.append(name, value[0], value[1])
    else
      value.forEach(item => body.append(name, item))
  }
  body.append(options.filename, options.file, options.file.name)

  const xhr = new XMLHttpRequest()
  const fail = () => {
    const message = xhr.responseText || `${options.method} ${options.action} ${xhr.status}`
    options.onError(new UploadAjaxError(message, xhr.status, options.method, options.action))
  }
  xhr.upload.onprogress = (event) => {
    const percent = event.total > 0
      ? event.loaded / event.total * 100
      : 0
    options.onProgress(Object.assign(event, { percent }))
  }
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300)
      options.onSuccess(responseBody(xhr))
    else
      fail()
  }
  xhr.onerror = fail
  xhr.ontimeout = fail
  xhr.open(options.method, options.action, true)
  xhr.withCredentials = options.withCredentials
  if (options.headers instanceof Headers) {
    options.headers.forEach((value, key) => xhr.setRequestHeader(key, value))
  }
  else {
    for (const [key, value] of Object.entries(options.headers)) {
      if (value != null)
        xhr.setRequestHeader(key, String(value))
    }
  }
  xhr.send(body)
  return xhr
}
