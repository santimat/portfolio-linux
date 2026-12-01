export type SnapZone =
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'maximize'

const EDGE_THRESHOLD = 20
const TOP_THRESHOLD = 14
const CORNER_THRESHOLD = 64

export function detectSnapZone(
  pointerX: number,
  pointerY: number,
  parentWidth: number,
  parentHeight: number,
): SnapZone | null {
  const nearLeft = pointerX <= EDGE_THRESHOLD
  const nearRight = parentWidth - pointerX <= EDGE_THRESHOLD
  const nearTop = pointerY <= TOP_THRESHOLD
  const nearBottom = parentHeight - pointerY <= EDGE_THRESHOLD

  const inTopCorner = pointerY <= CORNER_THRESHOLD
  const inBottomCorner = parentHeight - pointerY <= CORNER_THRESHOLD
  const inLeftCorner = pointerX <= CORNER_THRESHOLD
  const inRightCorner = parentWidth - pointerX <= CORNER_THRESHOLD

  if ((nearLeft && inTopCorner) || (nearTop && inLeftCorner)) {
    return 'top-left'
  }
  if ((nearRight && inTopCorner) || (nearTop && inRightCorner)) {
    return 'top-right'
  }
  if ((nearLeft && inBottomCorner) || (nearBottom && inLeftCorner)) {
    return 'bottom-left'
  }
  if ((nearRight && inBottomCorner) || (nearBottom && inRightCorner)) {
    return 'bottom-right'
  }

  if (nearTop) return 'maximize'
  if (nearLeft) return 'left'
  if (nearRight) return 'right'

  return null
}

export function getSnapBounds(
  zone: SnapZone,
  parentWidth: number,
  parentHeight: number,
) {
  const halfW = Math.floor(parentWidth / 2)
  const rightW = parentWidth - halfW
  const halfH = Math.floor(parentHeight / 2)
  const bottomH = parentHeight - halfH

  switch (zone) {
    case 'maximize':
      return { x: 0, y: 0, width: parentWidth, height: parentHeight }
    case 'left':
      return { x: 0, y: 0, width: halfW, height: parentHeight }
    case 'right':
      return { x: halfW, y: 0, width: rightW, height: parentHeight }
    case 'top-left':
      return { x: 0, y: 0, width: halfW, height: halfH }
    case 'top-right':
      return { x: halfW, y: 0, width: rightW, height: halfH }
    case 'bottom-left':
      return { x: 0, y: halfH, width: halfW, height: bottomH }
    case 'bottom-right':
      return { x: halfW, y: halfH, width: rightW, height: bottomH }
  }
}
