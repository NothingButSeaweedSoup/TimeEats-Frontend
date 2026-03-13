<template>
  <div class="min-h-screen flex items-center justify-center bg-background px-4">
    <div class="text-center max-w-md">
      <div class="flex justify-center mb-4">
        <img src="/Logo_Cyan.png" alt="适时而食" class="w-24 h-24" />
      </div>
      <h1 class="text-4xl font-bold text-primary mb-2">适时而食</h1>
      <p class="text-lg text-gray-600 mb-8">餐饮店数据管理系统</p>
      
      <div class="space-y-4">
        <a v-if="!authStore.isAuthenticated" href="/login" class="block bg-cta text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors duration-200 shadow-sm">
          前往登录页面
        </a>
        <a v-if="!authStore.isAuthenticated" href="/register" class="block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-sm">
          前往注册页面
        </a>
        <a v-if="authStore.isAuthenticated && !authStore.hasShop && authStore.isOwner" href="/create-shop" class="block bg-cta text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors duration-200 shadow-sm">
          创建商铺
        </a>
        <a v-if="authStore.isAuthenticated && !authStore.hasShop && !authStore.isOwner" href="/add-shop" class="block bg-cta text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors duration-200 shadow-sm">
          加入商铺
        </a>
        <a v-if="authStore.isAuthenticated && authStore.hasShop" href="/dashboard" class="block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-sm">
          前往仪表板
        </a>
      </div>
      
      <div class="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 class="text-sm font-semibold text-blue-900 mb-2">当前状态</h3>
        <p class="text-sm text-blue-700">
          认证状态: <span :class="authStore.isAuthenticated ? 'text-green-600 font-bold' : 'text-red-600 font-bold'">
            {{ authStore.isAuthenticated ? '已登录' : '未登录' }}
          </span>
        </p>
        <p v-if="authStore.user" class="text-sm text-blue-700 mt-1">
          用户名: {{ authStore.user.name }}
        </p>
        <p v-if="authStore.user" class="text-sm text-blue-700 mt-1">
          角色: {{ authStore.user.role }}
        </p>
        <p v-if="authStore.user" class="text-sm text-blue-700 mt-1">
          店铺ID: {{ authStore.user.shopId || '无' }}
        </p>
        <p v-if="authStore.user" class="text-sm text-blue-700 mt-1">
          店主: {{ authStore.user.isOwner ? '是' : '否' }}
        </p>
      </div>
    </div>

    <!-- Toast消息 -->
    <Toast
      :show="toast.show"
      :message="toast.message"
      :type="toast.type"
      @close="toast.show = false"
    />
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useAuthStore } from '../stores/auth'
import Toast from '../components/common/Toast.vue'

const authStore = useAuthStore()

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})
</script>
