import { memo } from 'react'
import { AsciiBackground } from '@/components/AsciiBackground'

export const DesktopWallpaper = memo(function DesktopWallpaper() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="desktop-wave-1 absolute -left-[18%] -top-[20%] h-[85%] w-[85%] blur-3xl" />
      <div className="desktop-wave-2 absolute -bottom-[22%] -right-[16%] h-[82%] w-[82%] blur-3xl" />
      <div className="desktop-wave-3 absolute left-[28%] top-[6%] h-[68%] w-[68%] blur-3xl" />
      <AsciiBackground />
    </div>
  )
})

export default DesktopWallpaper
