interface ImageViewerWindowProps {
  src: string
  alt: string
}

export function ImageViewerWindow({ src, alt }: ImageViewerWindowProps) {
  return (
    <div className="relative flex-1">
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-icon border border-surface-border bg-void-50/40 p-2">
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    </div>
  )
}

export default ImageViewerWindow
