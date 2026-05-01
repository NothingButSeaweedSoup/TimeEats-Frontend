<template>
  <div class="aurora-bg">
    <!-- 极光层 -->
    <div class="aurora-layer aurora-1"></div>
    <div class="aurora-layer aurora-2"></div>
    <div class="aurora-layer aurora-3"></div>
    <!-- 粒子 canvas -->
    <canvas ref="canvasRef" class="particles-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
let animId = null

onMounted(() => {
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')

  const resize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  window.addEventListener('resize', resize)

  // 粒子配置
  const PARTICLE_COUNT = window.innerWidth < 640 ? 30 : 80
  const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 0.5,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.5 + 0.2,
  }))

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const p of particles) {
      p.x += p.vx
      p.y += p.vy
      if (p.x < 0) p.x = canvas.width
      if (p.x > canvas.width) p.x = 0
      if (p.y < 0) p.y = canvas.height
      if (p.y > canvas.height) p.y = 0

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,255,255,${p.alpha})`
      ctx.fill()
    }

    // 连线：距离 < 100px 的粒子之间画细线
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x
        const dy = particles[i].y - particles[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 100) {
          ctx.beginPath()
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(particles[j].x, particles[j].y)
          ctx.strokeStyle = `rgba(255,255,255,${0.12 * (1 - dist / 100)})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }
    }

    animId = requestAnimationFrame(draw)
  }
  draw()

  onUnmounted(() => {
    cancelAnimationFrame(animId)
    window.removeEventListener('resize', resize)
  })
})
</script>

<style scoped>
.aurora-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.particles-canvas {
  position: absolute;
  inset: 0;
  z-index: 2;
}

.aurora-layer {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.55;
  mix-blend-mode: screen;
}

.aurora-1 {
  width: 70vw;
  height: 60vh;
  top: -20vh;
  left: -15vw;
  background: radial-gradient(ellipse, #3b82f6, #1d4ed8, transparent 70%);
  animation: aurora-drift1 14s ease-in-out infinite alternate;
}

.aurora-2 {
  width: 60vw;
  height: 55vh;
  top: 10vh;
  right: -10vw;
  background: radial-gradient(ellipse, #60a5fa, #2563eb, transparent 70%);
  animation: aurora-drift2 18s ease-in-out infinite alternate;
}

.aurora-3 {
  width: 50vw;
  height: 50vh;
  bottom: -10vh;
  left: 20vw;
  background: radial-gradient(ellipse, #93c5fd, #1e40af, transparent 70%);
  animation: aurora-drift3 22s ease-in-out infinite alternate;
}

@keyframes aurora-drift1 {
  0%   { transform: translate(0, 0) scale(1); }
  100% { transform: translate(8vw, 6vh) scale(1.15); }
}

@keyframes aurora-drift2 {
  0%   { transform: translate(0, 0) scale(1.05); }
  100% { transform: translate(-6vw, 8vh) scale(0.95); }
}

@keyframes aurora-drift3 {
  0%   { transform: translate(0, 0) scale(0.95); }
  100% { transform: translate(5vw, -5vh) scale(1.1); }
}
</style>
