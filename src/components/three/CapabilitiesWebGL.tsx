'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function CapabilitiesWebGL() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced   = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: import('three').WebGLRenderer
    let animId: number
    let cleanup: (() => void) | undefined

    const init = (w: number, h: number) => {
      import('three').then((THREE) => {
        const isMobile = w < 768
        const isTablet = w >= 768 && w < 1024

        const scene  = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100)
        camera.position.set(0, 0, isMobile ? 22 : 18)

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2))
        renderer.setSize(w, h)
        renderer.setClearColor(0x000000, 0)

        const meshes: import('three').Mesh[] = []

        // Scale shapes to viewport — smaller on mobile
        const scale = isMobile ? 0.6 : isTablet ? 0.8 : 1.0

        const shapes = [
          { geo: new THREE.IcosahedronGeometry(2.2 * scale, 1), pos: [-8 * scale, 3 * scale, -4],  speed: 0.003 },
          { geo: new THREE.OctahedronGeometry(1.4 * scale, 0),  pos: [ 7 * scale, -2 * scale, -2], speed: 0.005 },
          { geo: new THREE.TetrahedronGeometry(1.8 * scale, 0), pos: [ 2 * scale, 5 * scale, -6],  speed: 0.004 },
          { geo: new THREE.IcosahedronGeometry(1.0 * scale, 0), pos: [-5 * scale, -4 * scale, -3], speed: 0.006 },
          { geo: new THREE.OctahedronGeometry(0.8 * scale, 0),  pos: [ 9 * scale, 4 * scale, -5],  speed: 0.007 },
          // Extra shapes for visual richness on all screen sizes
          { geo: new THREE.TetrahedronGeometry(1.2 * scale, 0), pos: [-3 * scale, 0, -5],          speed: 0.004 },
          { geo: new THREE.OctahedronGeometry(1.6 * scale, 0),  pos: [ 4 * scale, -5 * scale, -4], speed: 0.003 },
        ]

        const wireMat = new THREE.MeshBasicMaterial({
          color:       0x629BB5,
          wireframe:   true,
          transparent: true,
          opacity:     isMobile ? 0.28 : 0.18, // more visible on mobile
        })

        shapes.forEach(({ geo, pos }) => {
          const mesh = new THREE.Mesh(geo, wireMat.clone())
          mesh.position.set(pos[0] ?? 0, pos[1] ?? 0, pos[2] ?? 0)
          scene.add(mesh)
          meshes.push(mesh)
        })

        // Torus — scale to viewport
        const torusGeo = new THREE.TorusGeometry(5 * scale, 0.04, 8, 80)
        const torusMat = new THREE.MeshBasicMaterial({ color: 0xDAEEE1, transparent: true, opacity: isMobile ? 0.15 : 0.08 })
        const torus    = new THREE.Mesh(torusGeo, torusMat)
        torus.rotation.x = Math.PI / 3
        scene.add(torus)

        let scrollY = 0
        const onScroll = () => { scrollY = window.scrollY }
        window.addEventListener('scroll', onScroll, { passive: true })

        // Handle resize — rebuild with new dimensions
        const ro = new ResizeObserver((entries) => {
          const entry0 = entries[0]
        if (!entry0) return
        const { width, height } = entry0.contentRect
          if (width === 0 || height === 0) return
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          renderer.setSize(width, height)
        })
        ro.observe(canvas.parentElement ?? canvas)

        function animate() {
          animId = requestAnimationFrame(animate)
          shapes.forEach(({ speed }, i) => {
            const mesh = meshes[i]
            const shape = shapes[i]
            if (mesh && shape) {
              mesh.rotation.x += speed
              mesh.rotation.y += speed * 0.7
              mesh.position.y = (shape.pos[1] ?? 0) + Math.sin(Date.now() * 0.0005 + i) * 0.4
            }
          })
          torus.rotation.z += 0.0006
          camera.position.y = -scrollY * 0.002
          renderer.render(scene, camera)
        }
        animate()

        cleanup = () => {
          cancelAnimationFrame(animId)
          ro.disconnect()
          window.removeEventListener('scroll', onScroll)
          renderer.dispose()
          shapes.forEach(({ geo }) => geo.dispose())
          torusGeo.dispose()
        }
      })
    }

    // ResizeObserver to get real size after layout
    const ro = new ResizeObserver((entries) => {
      const entry0 = entries[0]
        if (!entry0) return
        const { width, height } = entry0.contentRect
      if (width === 0 || height === 0) return
      ro.disconnect()
      init(width, height)
    })
    ro.observe(canvas.parentElement ?? canvas)

    return () => {
      ro.disconnect()
      cancelAnimationFrame(animId)
      cleanup?.()
    }
  }, [reduced])

  if (reduced) return null

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.7 }}
    />
  )
}
