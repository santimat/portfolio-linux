import { AppIndicator } from '@/components/AppIndicator'
import { Clock } from '@/components/Clock'
import { Settings } from '@/components/Settings'

export function TopPanel() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 grid h-8 select-none grid-cols-3 items-center border-b border-surface-border bg-surface bg-glass-panel px-4 text-[13px] font-medium text-ink shadow-glass-inset backdrop-blur-glass">
      <AppIndicator className="col-start-1 justify-self-start" />
      <Clock className="col-start-2 justify-self-center" />
      <Settings className="col-start-3 justify-self-end" />
    </header>
  )
}

export default TopPanel
