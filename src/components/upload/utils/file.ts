let id = Date.now()

export function genFileId() {
  return ++id
}

async function readEntry(entry: FileSystemEntry, signal: AbortSignal): Promise<File[]> {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject))
    if (signal.aborted)
      return []
    if (!file.webkitRelativePath) {
      Object.defineProperty(file, 'webkitRelativePath', {
        value: entry.fullPath.slice(1),
      })
    }
    return [file]
  }
  const reader = (entry as FileSystemDirectoryEntry).createReader()
  const files: File[] = []
  // 同一目录可能分批返回，直到读到空批次才算结束。
  while (true) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject))
    if (signal.aborted)
      return []
    if (!batch.length)
      return files
    const children = await Promise.all(batch.map(item => readEntry(item, signal).catch(() => [])))
    if (signal.aborted)
      return []
    for (const group of children) {
      for (const file of group)
        files.push(file)
    }
  }
}

export async function droppedFiles(data: DataTransfer, directory: boolean, signal: AbortSignal) {
  const files = Array.from(data.files)
  const entries = Array.from(data.items ?? [], item => item.webkitGetAsEntry?.())
  if (!directory) {
    return files.map((file, index) => {
      const entry = entries[index]
      return entry
        ? Object.assign(file, { isDirectory: entry.isDirectory })
        : file
    })
  }
  const batches = await Promise.all(entries.map(entry => entry
    ? readEntry(entry, signal).catch(() => [])
    : []))
  return batches.flat()
}
