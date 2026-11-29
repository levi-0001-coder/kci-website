'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function HeroParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced   = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current
    if (!canvas) return

    // On mobile, skip heavy particle count
    const isMobile = window.innerWidth < 768
    const NODE_COUNT = isMobile ? 55 : 120

    let renderer: import('three').WebGLRenderer
    let animId: number
    let cleanup: (() => void) | undefined

    const init = (w: number, h: number) => {
      import('three').then((THREE) => {
        const scene  = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000)
        camera.position.z = 28

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2))
        renderer.setSize(w, h)
        renderer.setClearColor(0x000000, 0)

        // Particles
        const positions = new Float32Array(NODE_COUNT * 3)
        const nodeData: { x: number; y: number; z: number; vx: number; vy: number; vz: number }[] = []

        for (let i = 0; i < NODE_COUNT; i++) {
          const x = (Math.random() - 0.5) * 50
          const y = (Math.random() - 0.5) * 30
          const z = (Math.random() - 0.5) * 20
          positions[i * 3]     = x
          positions[i * 3 + 1] = y
          positions[i * 3 + 2] = z
          nodeData.push({ x, y, z, vx: (Math.random() - 0.5) * 0.012, vy: (Math.random() - 0.5) * 0.008, vz: (Math.random() - 0.5) * 0.005 })
        }

        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        const mat = new THREE.PointsMaterial({ color: 0x629BB5, size: isMobile ? 0.22 : 0.18, transparent: true, opacity: 0.7, sizeAttenuation: true })
        const points = new THREE.Points(geo, mat)
        scene.add(points)

        // Lines (skip on mobile for perf)
        const linePositions: number[] = []
        const MAX_DIST = isMobile ? 6 : 8

        const lineGeo = new THREE.BufferGeometry()
        const lineMat = new THREE.LineBasicMaterial({ color: 0xDAEEE1, transparent: true, opacity: 0.15 })
        const lines   = new THREE.LineSegments(lineGeo, lineMat)
        scene.add(lines)

        function rebuildLines() {
          linePositions.length = 0
          const posAttr = geo.attributes['position']
          if (!posAttr) return
          const pos = posAttr.array as Float32Array
          for (let i = 0; i < NODE_COUNT; i++) {
            for (let j = i + 1; j < NODE_COUNT; j++) {
              const dx = pos[i*3]! - pos[j*3]!, dy = pos[i*3+1]! - pos[j*3+1]!, dz = pos[i*3+2]! - pos[j*3+2]!
              if (Math.sqrt(dx*dx + dy*dy + dz*dz) < MAX_DIST) {
                linePositions.push(pos[i*3]!, pos[i*3+1]!, pos[i*3+2]!, pos[j*3]!, pos[j*3+1]!, pos[j*3+2]!)
              }
            }
          }
        }

        let mouseX = 0, mouseY = 0
        const onMouse = (e: MouseEvent) => {
          mouseX = (e.clientX / window.innerWidth  - 0.5) * 2
          mouseY = (e.clientY / window.innerHeight - 0.5) * 2
        }
        window.addEventListener('mousemove', onMouse, { passive: true })

        let frame = 0
        function animate() {
          animId = requestAnimationFrame(animate)
          frame++
          const posAttr2 = geo.attributes['position']
          if (!posAttr2) return
          const posArr = posAttr2.array as Float32Array

          for (let i = 0; i < NODE_COUNT; i++) {
            nodeData[i]!.x += nodeData[i]!.vx
            nodeData[i]!.y += nodeData[i]!.vy
            nodeData[i]!.z += nodeData[i]!.vz
            if (Math.abs(nodeData[i]!.x) > 25) nodeData[i]!.vx *= -1
            if (Math.abs(nodeData[i]!.y) > 15) nodeData[i]!.vy *= -1
            if (Math.abs(nodeData[i]!.z) > 10) nodeData[i]!.vz *= -1
            posArr[i*3] = nodeData[i]!.x; posArr[i*3+1] = nodeData[i]!.y; posArr[i*3+2] = nodeData[i]!.z
          }
          const posAttr3 = geo.attributes['position']
          if (posAttr3) posAttr3.needsUpdate = true

          const lineRebuildEvery = isMobile ? 6 : 3
          if (frame % lineRebuildEvery === 0) {
            rebuildLines()
            lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePositions), 3))
          }

          if (!isMobile) {
            camera.position.x += (mouseX * 3 - camera.position.x) * 0.03
            camera.position.y += (-mouseY * 2 - camera.position.y) * 0.03
            camera.lookAt(scene.position)
          }
          points.rotation.y += 0.0008
          lines.rotation.y   = points.rotation.y
          renderer.render(scene, camera)
        }
        animate()

        cleanup = () => {
          cancelAnimationFrame(animId)
          window.removeEventListener('mousemove', onMouse)
          renderer.dispose()
          geo.dispose(); mat.dispose(); lineGeo.dispose(); lineMat.dispose()
        }
      })
    }

    // Use ResizeObserver to get real dimensions after paint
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
      style={{ opacity: 0.55 }}
    />
  )
}
