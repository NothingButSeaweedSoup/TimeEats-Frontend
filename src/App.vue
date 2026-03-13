<template>
  <router-view />
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useAuthStore } from './stores/auth'
import { autoValidateToken } from './utils/tokenValidator'

const authStore = useAuthStore()
let tokenCheckInterval = null

// 组件挂载时启动定期Token检查
onMounted(() => {
  // 每分钟检查一次Token有效性
  tokenCheckInterval = setInterval(() => {
    if (authStore.isAuthenticated) {
      autoValidateToken()
    }
  }, 60 * 1000) // 60秒
})

// 组件卸载时清除定时器
onUnmounted(() => {
  if (tokenCheckInterval) {
    clearInterval(tokenCheckInterval)
  }
})
</script>

<style>
/* 全局样式可以放在这里 */
</style>