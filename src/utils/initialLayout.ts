const TOP_PANEL_HEIGHT = 32
const MUSIC_WIDGET_HEIGHT = 180

export function getInitialDesktopLayout() {
  const desktopWidth =
    typeof window !== 'undefined' ? window.innerWidth : 1440
  const desktopHeight =
    typeof window !== 'undefined' ? window.innerHeight - TOP_PANEL_HEIGHT : 868

  const leftOffset = 200
  const rightMargin = Math.max(24, Math.round(desktopWidth * 0.09))
  const topMargin = 20
  const bottomMargin = 24
  const gap = 18

  const bentoWidth = Math.max(660, desktopWidth - leftOffset - rightMargin)
  const bentoHeight = Math.max(560, desktopHeight - topMargin - bottomMargin)

  const leftColWidth = Math.round(bentoWidth * 0.62)
  const rightColWidth = bentoWidth - leftColWidth - gap
  const rightColX = leftOffset + leftColWidth + gap

  const projectsHeight = Math.min(
    255,
    Math.max(215, Math.round(bentoHeight * 0.25)),
  )
  const aboutHeight = bentoHeight - projectsHeight - gap

  const maxInfoHeight = Math.max(360, bentoHeight - MUSIC_WIDGET_HEIGHT - gap)
  const infoHeight = Math.min(
    maxInfoHeight,
    Math.max(480, Math.round(bentoHeight * 0.62)),
  )

  return {
    projects: {
      position: { x: leftOffset, y: topMargin },
      size: { width: leftColWidth, height: projectsHeight },
    },
    about: {
      position: { x: leftOffset, y: topMargin + projectsHeight + gap },
      size: { width: leftColWidth, height: aboutHeight },
    },
    info: {
      position: { x: rightColX, y: topMargin },
      size: { width: rightColWidth, height: infoHeight },
    },
    musicWidget: {
      position: { x: rightColX, y: topMargin + infoHeight + gap },
    },
  }
}
