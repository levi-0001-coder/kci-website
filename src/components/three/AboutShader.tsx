'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function AboutShader() {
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
        const scene  = new THREE.Scene()
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true })
        renderer.setPixelRatio(1)
        renderer.setSize(w, h)
        renderer.setClearColor(0x000000, 0)

        const material = new THREE.ShaderMaterial({
          vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
          fragmentShader: `
            uniform float uTime;
            varying vec2 vUv;
            void main() {
              float t = uTime * 0.18;
              float n1 = sin(vUv.x * 3.0 + t) * cos(vUv.y * 2.5 - t * 0.7) * 0.5 + 0.5;
              float n2 = sin(vUv.x * 2.0 - t * 0.5) * sin(vUv.y * 3.5 + t * 0.3) * 0.5 + 0.5;
              vec3 col = mix(vec3(0.918, 0.957, 0.973), vec3(0.847, 0.918, 0.937), mix(n1, n2, 0.5) * 0.4);
              gl_FragColor = vec4(col, 0.6);
            }
          `,
          uniforms: { uTime: { value: 0 } },
          transparent: true,
        })

        scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))

        const ro = new ResizeObserver((entries) => {
          const entry0 = entries[0]
        if (!entry0) return
        const { width, height } = entry0.contentRect
          if (width && height) renderer.setSize(width, height)
        })
        ro.observe(canvas.parentElement ?? canvas)

        function animate() {
          animId = requestAnimationFrame(animate)
          if (material.uniforms['uTime']) material.uniforms['uTime'].value += 0.01
          renderer.render(scene, camera)
        }
        animate()

        cleanup = () => { cancelAnimationFrame(animId); ro.disconnect(); renderer.dispose() }
      })
    }

    const ro = new ResizeObserver((entries) => {
      const entry0 = entries[0]
        if (!entry0) return
        const { width, height } = entry0.contentRect
      if (width === 0 || height === 0) return
      ro.disconnect()
      init(width, height)
    })
    ro.observe(canvas.parentElement ?? canvas)

    return () => { ro.disconnect(); cancelAnimationFrame(animId); cleanup?.() }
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
