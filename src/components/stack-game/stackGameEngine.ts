import * as THREE from 'three'

export type GamePhase = 'idle' | 'playing' | 'gameover'

export interface StackGameCallbacks {
  onScoreChange: (score: number, combo: number) => void
  onPhaseChange: (phase: GamePhase) => void
}

interface StackedLayer {
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
  x: number
  z: number
  width: number
  depth: number
  index: number
}

interface ActiveLayer {
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
  axis: 'x' | 'z'
  direction: 1 | -1
  speed: number
  width: number
  depth: number
  x: number
  z: number
  y: number
  index: number
}

interface FallingPiece {
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
  vx: number
  vy: number
  vz: number
  rx: number
  rz: number
}

interface PulseRing {
  mesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
  age: number
  duration: number
}

const INITIAL_SIZE = 3
const BLOCK_HEIGHT = 0.52
const SWING_LIMIT = 4.2
const PERFECT_TOLERANCE = 0.14
const BASE_SPEED = 3.2
const MAX_SPEED = 6.6
const VIEW_SIZE = 7.4

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export class StackGameEngine {
  private container: HTMLElement
  private callbacks: StackGameCallbacks
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private resizeObserver: ResizeObserver

  private ambientLight: THREE.AmbientLight
  private keyLight: THREE.DirectionalLight
  private fillLight: THREE.DirectionalLight

  private pedestal: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial> | null =
    null
  private stack: StackedLayer[] = []
  private active: ActiveLayer | null = null
  private falling: FallingPiece[] = []
  private pulses: PulseRing[] = []

  private phase: GamePhase = 'idle'
  private score = 0
  private combo = 0
  private accentHex: string
  private isLightTheme: boolean

  private cameraTargetY = 0
  private currentCameraY = 0
  private targetZoom = 1
  private currentZoom = 1

  private rafId = 0
  private lastTimestamp = 0
  private disposed = false

  constructor(
    container: HTMLElement,
    accentHex: string,
    isLightTheme: boolean,
    callbacks: StackGameCallbacks,
  ) {
    this.container = container
    this.accentHex = accentHex
    this.isLightTheme = isLightTheme
    this.callbacks = callbacks

    this.scene = new THREE.Scene()

    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)
    const aspect = width / height

    this.camera = new THREE.OrthographicCamera(
      (-VIEW_SIZE * aspect) / 2,
      (VIEW_SIZE * aspect) / 2,
      VIEW_SIZE / 2,
      -VIEW_SIZE / 2,
      -30,
      80,
    )
    this.camera.position.set(10, 9.5, 10)
    this.camera.lookAt(0, 0, 0)

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(width, height)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    this.ambientLight = new THREE.AmbientLight(0xffffff, isLightTheme ? 0.92 : 0.72)
    this.scene.add(this.ambientLight)

    this.keyLight = new THREE.DirectionalLight(0xffffff, isLightTheme ? 0.95 : 1.15)
    this.keyLight.position.set(9, 18, 12)
    this.scene.add(this.keyLight)

    this.fillLight = new THREE.DirectionalLight(0xdbeafe, isLightTheme ? 0.45 : 0.35)
    this.fillLight.position.set(-10, 8, -8)
    this.scene.add(this.fillLight)

    this.resizeObserver = new ResizeObserver(() => this.handleResize())
    this.resizeObserver.observe(container)

    this.setupInitialTower()
    this.lastTimestamp = performance.now()
    this.rafId = requestAnimationFrame(this.animate)
  }

  public getPhase(): GamePhase {
    return this.phase
  }

  public setTheme(accentHex: string, isLightTheme: boolean) {
    this.accentHex = accentHex
    this.isLightTheme = isLightTheme

    this.ambientLight.intensity = isLightTheme ? 0.92 : 0.72
    this.keyLight.intensity = isLightTheme ? 0.95 : 1.15
    this.fillLight.intensity = isLightTheme ? 0.45 : 0.35

    if (this.pedestal) {
      this.pedestal.material.color.copy(this.computePedestalColor())
    }

    for (const layer of this.stack) {
      layer.mesh.material.color.copy(this.computeLayerColor(layer.index))
    }

    if (this.active) {
      this.active.mesh.material.color.copy(
        this.computeLayerColor(this.active.index),
      )
    }
  }

  public action() {
    if (this.phase === 'idle') {
      this.start()
      return
    }
    if (this.phase === 'playing') {
      this.placeActiveBlock()
      return
    }
    this.restart()
  }

  public start() {
    if (this.phase === 'playing') return
    if (this.phase === 'gameover') {
      this.restart()
      return
    }

    this.phase = 'playing'
    this.callbacks.onPhaseChange('playing')
    this.spawnNextActiveBlock()
  }

  public restart() {
    this.clearDynamicEntities()
    this.score = 0
    this.combo = 0
    this.targetZoom = 1
    this.callbacks.onScoreChange(0, 0)
    this.setupInitialTower()
    this.phase = 'playing'
    this.callbacks.onPhaseChange('playing')
    this.spawnNextActiveBlock()
  }

  public dispose() {
    if (this.disposed) return
    this.disposed = true

    cancelAnimationFrame(this.rafId)
    this.resizeObserver.disconnect()
    this.clearDynamicEntities()

    this.renderer.dispose()
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement)
    }
  }

  private computePedestalColor(): THREE.Color {
    const base = new THREE.Color(this.accentHex)
    const hsl = { h: 0, s: 0, l: 0 }
    base.getHSL(hsl)
    return new THREE.Color().setHSL(
      hsl.h,
      clamp(hsl.s * 0.55, 0.15, 0.5),
      this.isLightTheme ? 0.34 : 0.18,
    )
  }

  private computeLayerColor(index: number): THREE.Color {
    const base = new THREE.Color(this.accentHex)
    const hsl = { h: 0, s: 0, l: 0 }
    base.getHSL(hsl)

    const hueShift = Math.sin(index * 0.22) * 0.045 + index * 0.006
    const hue = (((hsl.h + hueShift) % 1) + 1) % 1
    const saturation = clamp(hsl.s * 0.92 + 0.08, 0.42, 0.88)
    const lightnessBase = this.isLightTheme
      ? clamp(hsl.l + 0.04, 0.38, 0.58)
      : clamp(hsl.l + 0.08, 0.36, 0.62)
    const lightnessWave = Math.sin(index * 0.45) * 0.09
    const lightness = clamp(lightnessBase + lightnessWave, 0.26, 0.74)

    return new THREE.Color().setHSL(hue, saturation, lightness)
  }

  private createBlockMaterial(color: THREE.Color): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.38,
      metalness: 0.08,
    })
  }

  private setupInitialTower() {
    this.clearDynamicEntities()

    // Pedestal base debajo de la torre
    const pedestalHeight = 4.2
    const pedestalGeo = new THREE.BoxGeometry(
      INITIAL_SIZE,
      pedestalHeight,
      INITIAL_SIZE,
    )
    const pedestalMat = this.createBlockMaterial(this.computePedestalColor())
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat)
    pedestalMesh.position.set(0, -pedestalHeight / 2 - BLOCK_HEIGHT / 2, 0)
    this.scene.add(pedestalMesh)
    this.pedestal = pedestalMesh

    // Bloque inicial (nivel 0)
    const baseGeo = new THREE.BoxGeometry(INITIAL_SIZE, BLOCK_HEIGHT, INITIAL_SIZE)
    const baseMat = this.createBlockMaterial(this.computeLayerColor(0))
    const baseMesh = new THREE.Mesh(baseGeo, baseMat)
    baseMesh.position.set(0, 0, 0)
    this.scene.add(baseMesh)

    this.stack.push({
      mesh: baseMesh,
      x: 0,
      z: 0,
      width: INITIAL_SIZE,
      depth: INITIAL_SIZE,
      index: 0,
    })

    this.cameraTargetY = 0.6
    this.currentCameraY = 0.6
    this.targetZoom = 1
    this.currentZoom = 1
  }

  private clearDynamicEntities() {
    if (this.pedestal) {
      this.scene.remove(this.pedestal)
      this.pedestal.geometry.dispose()
      this.pedestal.material.dispose()
      this.pedestal = null
    }

    for (const layer of this.stack) {
      this.scene.remove(layer.mesh)
      layer.mesh.geometry.dispose()
      layer.mesh.material.dispose()
    }
    this.stack = []

    if (this.active) {
      this.scene.remove(this.active.mesh)
      this.active.mesh.geometry.dispose()
      this.active.mesh.material.dispose()
      this.active = null
    }

    for (const piece of this.falling) {
      this.scene.remove(piece.mesh)
      piece.mesh.geometry.dispose()
      piece.mesh.material.dispose()
    }
    this.falling = []

    for (const pulse of this.pulses) {
      this.scene.remove(pulse.mesh)
      pulse.mesh.geometry.dispose()
      pulse.mesh.material.dispose()
    }
    this.pulses = []
  }

  private spawnNextActiveBlock() {
    const top = this.stack[this.stack.length - 1]
    if (!top) return

    const nextIndex = top.index + 1
    const axis: 'x' | 'z' = nextIndex % 2 === 1 ? 'x' : 'z'
    const direction: 1 | -1 = Math.random() > 0.5 ? 1 : -1
    const startOffset = -direction * SWING_LIMIT

    const x = axis === 'x' ? top.x + startOffset : top.x
    const z = axis === 'z' ? top.z + startOffset : top.z
    const y = nextIndex * BLOCK_HEIGHT

    const geo = new THREE.BoxGeometry(top.width, BLOCK_HEIGHT, top.depth)
    const mat = this.createBlockMaterial(this.computeLayerColor(nextIndex))
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    this.scene.add(mesh)

    const speed = Math.min(BASE_SPEED + nextIndex * 0.085, MAX_SPEED)

    this.active = {
      mesh,
      axis,
      direction,
      speed,
      width: top.width,
      depth: top.depth,
      x,
      z,
      y,
      index: nextIndex,
    }

    this.cameraTargetY = y + 0.6
  }

  private spawnPerfectPulse(x: number, y: number, z: number, width: number, depth: number) {
    const radius = Math.max(width, depth) * 0.62
    const geo = new THREE.RingGeometry(radius * 0.88, radius, 4)
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.x = -Math.PI / 2
    mesh.rotation.z = Math.PI / 4
    mesh.position.set(x, y - BLOCK_HEIGHT * 0.45, z)
    this.scene.add(mesh)

    this.pulses.push({
      mesh,
      age: 0,
      duration: 0.42,
    })
  }

  private spawnFallingPiece(
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    color: THREE.Color,
    axis: 'x' | 'z',
    sign: number,
  ) {
    const geo = new THREE.BoxGeometry(width, BLOCK_HEIGHT, depth)
    const mat = this.createBlockMaterial(color.clone())
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    this.scene.add(mesh)

    this.falling.push({
      mesh,
      vx: axis === 'x' ? sign * 1.15 : 0,
      vy: 0.6,
      vz: axis === 'z' ? sign * 1.15 : 0,
      rx: axis === 'z' ? sign * 2.4 : 0,
      rz: axis === 'x' ? -sign * 2.4 : 0,
    })
  }

  private placeActiveBlock() {
    if (!this.active) return
    const current = this.active
    const prev = this.stack[this.stack.length - 1]
    if (!prev) return

    const isX = current.axis === 'x'
    const delta = isX ? current.x - prev.x : current.z - prev.z
    const prevSize = isX ? prev.width : prev.depth
    const absDelta = Math.abs(delta)

    // Falla completa: el bloque cae entero
    if (absDelta >= prevSize) {
      const color = current.mesh.material.color.clone()
      this.scene.remove(current.mesh)
      current.mesh.geometry.dispose()
      current.mesh.material.dispose()
      this.active = null

      this.spawnFallingPiece(
        current.x,
        current.y,
        current.z,
        current.width,
        current.depth,
        color,
        current.axis,
        Math.sign(delta) || 1,
      )

      this.phase = 'gameover'
      this.targetZoom = Math.max(0.74, 0.94 - Math.min(this.score, 24) * 0.006)
      this.callbacks.onPhaseChange('gameover')
      return
    }

    const color = current.mesh.material.color.clone()
    this.scene.remove(current.mesh)
    current.mesh.geometry.dispose()
    current.mesh.material.dispose()
    this.active = null

    let nextWidth = current.width
    let nextDepth = current.depth
    let nextX = current.x
    let nextZ = current.z

    if (absDelta <= PERFECT_TOLERANCE) {
      // Colocación perfecta: snap exacto y combo
      nextX = prev.x
      nextZ = prev.z
      this.combo += 1

      // Bonus clásico: tras 5 perfectos seguidos recupera un poco de ancho
      if (this.combo >= 5) {
        if (isX) {
          nextWidth = Math.min(INITIAL_SIZE, prev.width + 0.16)
        } else {
          nextDepth = Math.min(INITIAL_SIZE, prev.depth + 0.16)
        }
      }

      this.spawnPerfectPulse(nextX, current.y, nextZ, nextWidth, nextDepth)
    } else {
      // Corte parcial: se queda la intersección y cae el sobrante
      this.combo = 0
      const overlap = prevSize - absDelta
      const sign = Math.sign(delta)

      if (isX) {
        nextWidth = overlap
        nextX = prev.x + delta / 2
        const overhangX = nextX + sign * (overlap / 2 + absDelta / 2)
        this.spawnFallingPiece(
          overhangX,
          current.y,
          current.z,
          absDelta,
          current.depth,
          color,
          'x',
          sign,
        )
      } else {
        nextDepth = overlap
        nextZ = prev.z + delta / 2
        const overhangZ = nextZ + sign * (overlap / 2 + absDelta / 2)
        this.spawnFallingPiece(
          current.x,
          current.y,
          overhangZ,
          current.width,
          absDelta,
          color,
          'z',
          sign,
        )
      }
    }

    const placedGeo = new THREE.BoxGeometry(nextWidth, BLOCK_HEIGHT, nextDepth)
    const placedMat = this.createBlockMaterial(color)
    const placedMesh = new THREE.Mesh(placedGeo, placedMat)
    placedMesh.position.set(nextX, current.y, nextZ)
    this.scene.add(placedMesh)

    this.stack.push({
      mesh: placedMesh,
      x: nextX,
      z: nextZ,
      width: nextWidth,
      depth: nextDepth,
      index: current.index,
    })

    this.score += 1
    this.callbacks.onScoreChange(this.score, this.combo)
    this.spawnNextActiveBlock()
  }

  private handleResize() {
    if (this.disposed) return
    const width = Math.max(this.container.clientWidth, 1)
    const height = Math.max(this.container.clientHeight, 1)
    const aspect = width / height

    this.camera.left = (-VIEW_SIZE * aspect) / 2
    this.camera.right = (VIEW_SIZE * aspect) / 2
    this.camera.top = VIEW_SIZE / 2
    this.camera.bottom = -VIEW_SIZE / 2
    this.camera.updateProjectionMatrix()

    this.renderer.setSize(width, height)
  }

  private animate = (timestamp: number) => {
    if (this.disposed) return

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05)
    this.lastTimestamp = timestamp

    // Movimiento oscilatorio del bloque activo
    if (this.phase === 'playing' && this.active) {
      const top = this.stack[this.stack.length - 1]
      const anchor = this.active.axis === 'x' ? (top?.x ?? 0) : (top?.z ?? 0)

      if (this.active.axis === 'x') {
        this.active.x += this.active.direction * this.active.speed * dt
        if (this.active.x > anchor + SWING_LIMIT) {
          this.active.x = anchor + SWING_LIMIT
          this.active.direction = -1
        } else if (this.active.x < anchor - SWING_LIMIT) {
          this.active.x = anchor - SWING_LIMIT
          this.active.direction = 1
        }
        this.active.mesh.position.x = this.active.x
      } else {
        this.active.z += this.active.direction * this.active.speed * dt
        if (this.active.z > anchor + SWING_LIMIT) {
          this.active.z = anchor + SWING_LIMIT
          this.active.direction = -1
        } else if (this.active.z < anchor - SWING_LIMIT) {
          this.active.z = anchor - SWING_LIMIT
          this.active.direction = 1
        }
        this.active.mesh.position.z = this.active.z
      }
    }

    // Física de los trozos cortados que caen
    for (let i = this.falling.length - 1; i >= 0; i -= 1) {
      const piece = this.falling[i]
      piece.vy -= 22 * dt
      piece.mesh.position.x += piece.vx * dt
      piece.mesh.position.y += piece.vy * dt
      piece.mesh.position.z += piece.vz * dt
      piece.mesh.rotation.x += piece.rx * dt
      piece.mesh.rotation.z += piece.rz * dt

      if (piece.mesh.position.y < this.currentCameraY - 14) {
        this.scene.remove(piece.mesh)
        piece.mesh.geometry.dispose()
        piece.mesh.material.dispose()
        this.falling.splice(i, 1)
      }
    }

    // Animación de anillos de colocación perfecta
    for (let i = this.pulses.length - 1; i >= 0; i -= 1) {
      const pulse = this.pulses[i]
      pulse.age += dt
      const progress = pulse.age / pulse.duration
      if (progress >= 1) {
        this.scene.remove(pulse.mesh)
        pulse.mesh.geometry.dispose()
        pulse.mesh.material.dispose()
        this.pulses.splice(i, 1)
      } else {
        const scale = 1 + progress * 0.45
        pulse.mesh.scale.set(scale, scale, 1)
        pulse.mesh.material.opacity = 0.75 * (1 - progress)
      }
    }

    // Seguimiento suave de la cámara y zoom
    const lerpFactor = 1 - Math.exp(-6.5 * dt)
    this.currentCameraY += (this.cameraTargetY - this.currentCameraY) * lerpFactor
    this.currentZoom += (this.targetZoom - this.currentZoom) * lerpFactor

    this.camera.position.set(10, this.currentCameraY + 8.8, 10)
    this.camera.lookAt(0, this.currentCameraY, 0)
    if (Math.abs(this.camera.zoom - this.currentZoom) > 0.0005) {
      this.camera.zoom = this.currentZoom
      this.camera.updateProjectionMatrix()
    }

    this.renderer.render(this.scene, this.camera)
    this.rafId = requestAnimationFrame(this.animate)
  }
}
