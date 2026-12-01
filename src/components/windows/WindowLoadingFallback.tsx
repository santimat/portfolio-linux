export function WindowLoadingFallback() {
  return (
    <div className="flex flex-1 items-center justify-center py-12">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-surface-border border-t-ink-muted" />
    </div>
  )
}

export default WindowLoadingFallback
