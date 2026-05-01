<template>
  <div class="ai-loading-wrap">
    <div class="ai-loading-card">
      <!-- 图标 -->
      <div class="ai-icon-ring">
        <svg class="ai-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      </div>

      <!-- 文字 -->
      <p class="ai-title">{{ title }}</p>
      <p class="ai-subtitle">{{ subtitle }}</p>

      <!-- 进度点 -->
      <div class="ai-dots">
        <span class="dot" style="animation-delay: 0s" />
        <span class="dot" style="animation-delay: 0.2s" />
        <span class="dot" style="animation-delay: 0.4s" />
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title:    { type: String, default: 'AI 正在生成中' },
  subtitle: { type: String, default: '这可能需要 10～30 秒，请耐心等待' },
})
</script>

<style scoped>
.ai-loading-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 3rem 1rem;
}

.ai-loading-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 1rem;
  padding: 2.5rem 3rem;
  min-width: 280px;
  box-shadow: 0 4px 20px rgba(6, 182, 212, 0.08);
}

.ai-icon-ring {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ecfeff, #cffafe);
  border: 2px solid #a5f3fc;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse-ring 2s ease-in-out infinite;
}

.ai-icon-svg {
  width: 30px;
  height: 30px;
  color: #0891b2;
}

.ai-title {
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.ai-subtitle {
  font-size: 0.8rem;
  color: #94a3b8;
  margin: 0;
}

.ai-dots {
  display: flex;
  gap: 6px;
  margin: 0.25rem 0;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #0891b2;
  animation: bounce-dot 1s ease-in-out infinite;
}

@keyframes pulse-ring {
  0%, 100% { box-shadow: 0 0 0 0 rgba(6, 182, 212, 0.2); }
  50%       { box-shadow: 0 0 0 8px rgba(6, 182, 212, 0); }
}

@keyframes bounce-dot {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40%           { transform: translateY(-6px); opacity: 1; }
}
@media (max-width: 640px) {
  .ai-loading-card { padding: 1.5rem 1.5rem; min-width: 0; }
  .ai-icon-ring { width: 48px; height: 48px; }
  .ai-icon-svg { width: 24px; height: 24px; }
  .ai-title { font-size: 0.9rem; }
  .ai-subtitle { font-size: 0.75rem; }
}
</style>
