import {
  DESKTOP_DOCK_RESERVE,
  DESKTOP_ICON_COLUMN_RIGHT,
} from '@/utils/desktopGrid'

const TOP_PANEL_HEIGHT = 32

// Márgenes de la composición
const GUTTER = 24
const TOP_MARGIN = 20
const GAP = 18

// Breakpoint a partir del cual Sobre mí y Proyectos entran lado a lado
const SPLIT_MIN_VIEWPORT = 1100

// Límites para que la composición no se estire en pantallas grandes
const MAX_COMPOSITION_WIDTH = 1280
const MAX_COMPOSITION_HEIGHT = 720
const RIGHT_COLUMN_RATIO = 0.44

// Alto que necesita Proyectos para mostrar sus cards (2 filas) sin hueco
const PROJECTS_CONTENT_HEIGHT = 424
const PROJECTS_MIN_HEIGHT = 260

const ABOUT_MIN_WIDTH = 520
const ABOUT_MAX_SINGLE_WIDTH = 760

const MUSIC_WIDGET_HEIGHT = 196
const MUSIC_WIDGET_WIDTH = 310

interface Point {
  x: number
  y: number
}

interface Size {
  width: number
  height: number
}

interface WindowRect {
  position: Point
  size: Size
}

export interface InitialDesktopLayout {
  mode: 'split' | 'single'
  about: WindowRect
  projects: WindowRect | null
  musicWidget: { position: Point; width: number }
}

export function getInitialDesktopLayout(): InitialDesktopLayout {
  const viewportWidth =
    typeof window !== 'undefined' ? window.innerWidth : 1440
  const desktopHeight =
    (typeof window !== 'undefined' ? window.innerHeight : 900) -
    TOP_PANEL_HEIGHT

  // Área libre: a la derecha de la columna de íconos y por encima del dock
  const areaLeft = DESKTOP_ICON_COLUMN_RIGHT + GUTTER
  const areaWidth = Math.max(360, viewportWidth - areaLeft - GUTTER)
  const areaHeight = Math.max(
    420,
    desktopHeight - TOP_MARGIN - DESKTOP_DOCK_RESERVE,
  )

  const height = Math.min(areaHeight, MAX_COMPOSITION_HEIGHT)
  const top = TOP_MARGIN + Math.round((areaHeight - height) / 2)

  if (viewportWidth >= SPLIT_MIN_VIEWPORT) {
    // Sobre mí a la izquierda | Proyectos + música a la derecha
    const width = Math.min(areaWidth, MAX_COMPOSITION_WIDTH)
    const left = areaLeft + Math.round((areaWidth - width) / 2)
    const rightWidth = Math.round((width - GAP) * RIGHT_COLUMN_RATIO)
    const aboutWidth = width - GAP - rightWidth
    const rightX = left + aboutWidth + GAP

    const projectsHeight = Math.max(
      PROJECTS_MIN_HEIGHT,
      Math.min(PROJECTS_CONTENT_HEIGHT, height - MUSIC_WIDGET_HEIGHT - GAP),
    )

    return {
      mode: 'split',
      about: {
        position: { x: left, y: top },
        size: { width: aboutWidth, height },
      },
      projects: {
        position: { x: rightX, y: top },
        size: { width: rightWidth, height: projectsHeight },
      },
      // La música se alinea abajo para que ambas columnas cierren en la misma línea
      musicWidget: {
        position: { x: rightX, y: top + height - MUSIC_WIDGET_HEIGHT },
        width: rightWidth,
      },
    }
  }

  // Pantallas angostas: una sola ventana protagonista y la música al costado
  const aboutWithMusicWidth = areaWidth - MUSIC_WIDGET_WIDTH - GAP
  const fitsMusicBeside = aboutWithMusicWidth >= ABOUT_MIN_WIDTH

  if (fitsMusicBeside) {
    const musicX = areaLeft + aboutWithMusicWidth + GAP

    return {
      mode: 'single',
      about: {
        position: { x: areaLeft, y: top },
        size: { width: aboutWithMusicWidth, height },
      },
      projects: null,
      musicWidget: {
        position: { x: musicX, y: top + height - MUSIC_WIDGET_HEIGHT },
        width: MUSIC_WIDGET_WIDTH,
      },
    }
  }

  // Muy angosto: la ventana ocupa el área y la música queda detrás, abajo
  const aboutWidth = Math.min(areaWidth, ABOUT_MAX_SINGLE_WIDTH)

  return {
    mode: 'single',
    about: {
      position: {
        x: areaLeft + Math.round((areaWidth - aboutWidth) / 2),
        y: top,
      },
      size: { width: aboutWidth, height },
    },
    projects: null,
    musicWidget: {
      position: {
        x: Math.max(areaLeft, viewportWidth - GUTTER - MUSIC_WIDGET_WIDTH),
        y: top + height - MUSIC_WIDGET_HEIGHT,
      },
      width: MUSIC_WIDGET_WIDTH,
    },
  }
}
