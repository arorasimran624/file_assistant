import { useEffect, useRef } from "react"

export default function ParticleCanvas() {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const observerRef = useRef(null)

  const sizeRef = useRef({ width: 0, height: 0 })
  const particlesRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    const DPR = window.devicePixelRatio || 1

    const resizeCanvas = () => {
      const width = document.documentElement.clientWidth
      const height = document.documentElement.clientHeight

      sizeRef.current = { width, height }

      canvas.width = width * DPR
      canvas.height = height * DPR

      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)

      // Clamp particles inside new bounds
      particlesRef.current.forEach(p => {
        p.x = Math.min(p.x, width)
        p.y = Math.min(p.y, height)
      })
    }

    resizeCanvas()

    observerRef.current = new ResizeObserver(resizeCanvas)
    observerRef.current.observe(document.documentElement)

    // Create particles AFTER size is known
    particlesRef.current = Array.from({ length: 90 }, () => ({
      x: Math.random() * sizeRef.current.width,
      y: Math.random() * sizeRef.current.height,
      r: Math.random() * 2 + 0.5,
      vx: Math.random() * 0.35 - 0.175,
      vy: Math.random() * 0.35 - 0.175,
      o: Math.random() * 0.4 + 0.1,
    }))

    const animate = () => {
      const { width, height } = sizeRef.current

      ctx.fillStyle = "rgba(10,10,15,0.07)"
      ctx.fillRect(0, 0, width, height)

      particlesRef.current.forEach(p => {
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0) p.x = width
        if (p.y < 0) p.y = height
        if (p.x > width) p.x = 0
        if (p.y > height) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0,212,255,${p.o})`
        ctx.fill()
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationRef.current)
      observerRef.current?.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
    />
  )
}
