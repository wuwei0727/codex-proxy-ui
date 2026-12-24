export const pictureColumns = 'grid-cols-[repeat(auto-fill,minmax(min(100%,6.5rem),1fr))]'

export const pictureActions = [
  'absolute inset-e-1.5 top-1.5 gap-1 transition-opacity duration-z-fast motion-reduce:transition-none',
  'pointer-events-none opacity-0 group-hover/card:pointer-events-auto group-hover/card:opacity-100',
  'has-[[role=progressbar]]:pointer-events-auto has-[[role=progressbar]]:opacity-100',
  'group-has-focus-visible/card:pointer-events-auto group-has-focus-visible/card:opacity-100',
  'pointer-coarse:pointer-events-auto pointer-coarse:opacity-100',
]

export const pictureButton = 'size-6! rounded-z-sm! bg-z-bg-elevated/90! shadow-z-popover hover:bg-z-bg-elevated! pointer-coarse:size-8!'
