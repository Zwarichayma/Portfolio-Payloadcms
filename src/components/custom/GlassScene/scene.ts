import * as THREE from 'three'
import { SimplexNoise } from 'three/examples/jsm/math/SimplexNoise.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export interface GlassSceneOptions {
  isDark: boolean
  /** Fewer vertices and no transmission pass, for phones and tablets. */
  lowPower: boolean
}

export interface GlassSceneHandle {
  dispose: () => void
  /** Draw one frame. `time` and `delta` are in seconds. */
  render: (time: number, delta: number) => void
  resize: (width: number, height: number) => void
  /** Pointer position, each axis from -1 to 1. */
  setPointer: (x: number, y: number) => void
  /** Hero scroll progress, from 0 to 1. */
  setScroll: (progress: number) => void
  /** Internal resolution, as a multiplier of CSS pixels. Lower it on slow machines. */
  setPixelRatio: (ratio: number) => void
  setTheme: (isDark: boolean) => void
}

const BACKGROUND = { dark: '#0b0b0f', light: '#fff8f5' }
const NOISE_SCALE = 0.85
const CAMERA_Z = 7

/** Studio made of coloured light panels: they are what the glass and the satellites reflect. */
const createStudio = () => {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color('#1a0a0c')
  const panel = new THREE.PlaneGeometry(1, 1)
  const lights = [
    { color: '#ffffff', intensity: 9, position: [0, 6, 1], size: [7, 2.2] },
    { color: '#e5484d', intensity: 11, position: [6, 1, 2], size: [3, 7] },
    { color: '#6366f1', intensity: 9, position: [-6, 0, 1], size: [3, 8] },
    { color: '#38bdf8', intensity: 6, position: [-3, -4, 4], size: [5, 1.6] },
    { color: '#f472b6', intensity: 7, position: [3.5, -5, -1], size: [5, 2] },
    { color: '#f5b5ae', intensity: 4, position: [0, 1, 7], size: [2, 3] },
  ] as const
  const materials = lights.map(({ color, intensity, position, size }) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
    material.color.set(color).multiplyScalar(intensity)
    const mesh = new THREE.Mesh(panel, material)
    mesh.position.set(position[0], position[1], position[2])
    mesh.scale.set(size[0], size[1], 1)
    mesh.lookAt(0, 0, 0)
    studio.add(mesh)
    return material
  })
  return {
    dispose: () => {
      panel.dispose()
      materials.forEach((material) => material.dispose())
    },
    scene: studio,
  }
}

/** Throws when WebGL is unavailable: the caller is expected to show a fallback. */
export const createGlassScene = (
  canvas: HTMLCanvasElement,
  { isDark, lowPower }: GlassSceneOptions,
): GlassSceneHandle => {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    canvas,
    powerPreference: 'high-performance',
  })
  // The view through the glass is blurry anyway: half resolution is not noticeable.
  renderer.transmissionResolutionScale = 0.5
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  // An opaque background is required: transmission samples what is drawn behind the glass.
  const background = new THREE.Color()
  scene.background = background

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60)
  camera.position.z = CAMERA_Z

  const pmrem = new THREE.PMREMGenerator(renderer)
  const studio = createStudio()
  const environment = pmrem.fromScene(studio.scene, 0.03)
  scene.environment = environment.texture
  studio.dispose()
  pmrem.dispose()

  const keyLight = new THREE.PointLight('#e5484d', 60)
  keyLight.position.set(3, 3, 3)
  const rimLight = new THREE.PointLight('#38bdf8', 35)
  rimLight.position.set(-4, -2, 2)
  scene.add(keyLight, rimLight)

  // Everything that follows the pointer lives in this group.
  const stage = new THREE.Group()
  scene.add(stage)

  // --- Glass blob ---------------------------------------------------------
  const source = new THREE.IcosahedronGeometry(1.45, lowPower ? 10 : 20)
  // Drop per-face attributes so vertices can be shared, which gives smooth normals.
  source.deleteAttribute('normal')
  source.deleteAttribute('uv')
  const blobGeometry = mergeVertices(source)
  source.dispose()
  const positions = blobGeometry.attributes.position as THREE.BufferAttribute
  const restPositions = Float32Array.from(positions.array)

  const glass = new THREE.MeshPhysicalMaterial({
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 1,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [120, 480],
    metalness: lowPower ? 0.35 : 0,
    roughness: lowPower ? 0.16 : 0.06,
  })
  if (!lowPower) {
    glass.transmission = 1
    glass.thickness = 1.6
    glass.ior = 1.32
  }
  const blob = new THREE.Mesh(blobGeometry, glass)
  stage.add(blob)

  const noise = new SimplexNoise()
  const deform = (time: number, amplitude: number) => {
    const target = positions.array as Float32Array
    const t = time * 0.22
    for (let i = 0; i < restPositions.length; i += 3) {
      const x = restPositions[i]
      const y = restPositions[i + 1]
      const z = restPositions[i + 2]
      const n = noise.noise4d(x * NOISE_SCALE, y * NOISE_SCALE, z * NOISE_SCALE, t)
      const k = 1 + n * amplitude
      target[i] = x * k
      target[i + 1] = y * k
      target[i + 2] = z * k
    }
    positions.needsUpdate = true
    blobGeometry.computeVertexNormals()
  }

  // --- Floating satellites --------------------------------------------------
  const satelliteMaterial = new THREE.MeshPhysicalMaterial({
    clearcoat: 1,
    metalness: 0.55,
    roughness: 0.18,
  })
  const shapes = {
    capsule: new THREE.CapsuleGeometry(0.09, 0.26, 8, 20),
    ring: new THREE.TorusGeometry(0.24, 0.065, 20, 56),
    sphere: new THREE.SphereGeometry(0.13, 32, 24),
  }
  const satellites = (
    [
      ['ring', -1.9, 1.5, -0.6],
      ['sphere', 1.85, 1.65, -0.4],
      ['capsule', 2.15, -0.5, -0.9],
      ['ring', 1.35, -1.8, 0.2],
      ['sphere', -1.75, -1.35, 0.3],
      ['capsule', -2.3, 0.1, -1.4],
    ] as const
  ).map(([shape, x, y, z], index) => {
    const mesh = new THREE.Mesh(shapes[shape], satelliteMaterial)
    mesh.position.set(x, y, z)
    mesh.rotation.set(index, index * 0.7, 0)
    stage.add(mesh)
    return { index, mesh, y }
  })

  // --- Star field -----------------------------------------------------------
  const starCount = lowPower ? 260 : 700
  const starPositions = new Float32Array(starCount * 3)
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 34
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 20
    starPositions[i * 3 + 2] = -3 - Math.random() * 14
  }
  const starGeometry = new THREE.BufferGeometry()
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
  const starMaterial = new THREE.PointsMaterial({
    depthWrite: false,
    size: 0.05,
    transparent: true,
  })
  const stars = new THREE.Points(starGeometry, starMaterial)
  scene.add(stars)

  // --- State ------------------------------------------------------------------
  const pointer = new THREE.Vector2()
  const easedPointer = new THREE.Vector2()
  let scroll = 0
  let easedScroll = 0
  const anchor = new THREE.Vector2()
  let scale = 1

  const setTheme = (dark: boolean) => {
    background.set(dark ? BACKGROUND.dark : BACKGROUND.light)
    // Exact page colour: the canvas must blend with the sections around it.
    scene.environmentIntensity = dark ? 1.1 : 1
    if (!lowPower) {
      // Pure transmission over a near-black page reads as a black hole, so in the dark theme
      // part of the light comes from the violet body of the glass itself.
      glass.transmission = dark ? 0.72 : 1
      glass.attenuationDistance = dark ? 6 : 2.4
      glass.emissive.set(dark ? '#7a1015' : '#000000')
      glass.emissiveIntensity = dark ? 0.55 : 0
    }
    glass.color.set(lowPower ? (dark ? '#e5484d' : '#f5b5ae') : dark ? '#f0716f' : '#ffe9e4')
    glass.attenuationColor.set(dark ? '#c8202b' : '#f0716f')
    satelliteMaterial.color.set(dark ? '#c8202b' : '#f0716f')
    starMaterial.color.set(dark ? '#c7d2fe' : '#c8202b')
    starMaterial.opacity = dark ? 0.85 : 0.4
  }

  const resize = (width: number, height: number) => {
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()

    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAMERA_Z
    const halfWidth = halfHeight * camera.aspect
    if (width >= 1024) {
      // Behind the code card, in the right half.
      anchor.set(Math.min(halfWidth * 0.42, 2.2), 0.05)
      scale = 1
    } else {
      // Stacked layout: smaller, near the top, behind the name.
      anchor.set(0, halfHeight * 0.52)
      scale = 0.42
    }
  }

  const render = (time: number, delta: number) => {
    const ease = 1 - Math.exp(-delta * 4)
    easedPointer.lerp(pointer, ease)
    easedScroll += (scroll - easedScroll) * ease

    deform(time, 0.16 + easedScroll * 0.34)
    blob.rotation.y = time * 0.12 + easedScroll * 1.6
    blob.rotation.z = time * 0.05

    for (const { index, mesh, y } of satellites) {
      mesh.position.y = y + Math.sin(time * 0.7 + index * 1.7) * 0.14
      mesh.rotation.x += delta * (0.2 + index * 0.03)
      mesh.rotation.y += delta * 0.25
    }

    stage.position.set(
      anchor.x + easedPointer.x * 0.12,
      anchor.y + easedPointer.y * 0.12 + easedScroll * 0.9,
      -easedScroll * 3,
    )
    stage.rotation.set(-easedPointer.y * 0.22, easedPointer.x * 0.32, 0)
    stage.scale.setScalar(scale)

    stars.rotation.y = easedPointer.x * 0.04
    stars.position.y = easedScroll * 2

    renderer.render(scene, camera)
  }

  setTheme(isDark)

  return {
    dispose: () => {
      blobGeometry.dispose()
      glass.dispose()
      Object.values(shapes).forEach((geometry) => geometry.dispose())
      satelliteMaterial.dispose()
      starGeometry.dispose()
      starMaterial.dispose()
      environment.dispose()
      renderer.dispose()
    },
    render,
    resize,
    setPixelRatio: (ratio) => renderer.setPixelRatio(ratio),
    setPointer: (x, y) => pointer.set(x, y),
    setScroll: (progress) => {
      scroll = THREE.MathUtils.clamp(progress, 0, 1)
    },
    setTheme,
  }
}
