import { useState } from 'react'
import spidermanImg from '@/assets/img/spiderman-background.webp'

export function SpidermanWallpaper() {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src={spidermanImg}
        alt=""
        aria-hidden="true"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/35"
      />
    </div>
  )
}

export default SpidermanWallpaper
