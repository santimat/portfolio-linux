import { type RefObject, useEffect } from 'react'

function buildFaviconSvg(innerSvgMarkup: string): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">',
    '<rect width="32" height="32" rx="8" fill="#0d0f12"/>',
    '<svg x="6" y="6" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f5f2eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">',
    innerSvgMarkup,
    '</svg>',
    '</svg>',
  ].join('')
}

export function useSyncFavicon(
  iconRef: RefObject<SVGSVGElement | null>,
  appLabel: string,
) {
  useEffect(() => {
    document.title = `${appLabel} — Santino Maturo`

    const svgEl = iconRef.current
    if (!svgEl) return

    const svg = buildFaviconSvg(svgEl.innerHTML)
    const href = `data:image/svg+xml,${encodeURIComponent(svg)}`

    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }

    link.type = 'image/svg+xml'
    link.href = href
  }, [iconRef, appLabel])
}
