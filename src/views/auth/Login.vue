<template>
  <div class="min-h-screen flex items-center justify-center bg-background px-4 py-12">
    <!-- 检查 Token 加载状态 -->
    <div v-if="checking" class="text-center">
      <div class="flex justify-center mb-4">
        <img src="/Logo_Cyan.png" alt="适时而食" class="w-20 h-20 animate-pulse" />
      </div>
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
      <p class="text-slate-600">正在验证登录状态...</p>
    </div>

    <!-- 登录表单 -->
    <div v-else class="w-full max-w-md">
      <!-- Logo和标题 -->
      <div class="text-center mb-8">
        <div class="flex justify-center mb-4">
          <img src="/Logo_Cyan.png" alt="适时而食" class="w-20 h-20" />
        </div>
        <h1 class="text-3xl font-bold text-text mb-2">适时而食</h1>
        <p class="text-gray-600">餐饮店数据管理系统</p>
      </div>

      <!-- 登录卡片 -->
      <div class="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
        <h2 class="text-2xl font-semibold text-text mb-6">登录</h2>
        
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- 手机号输入 -->
          <BaseInput
            v-model="form.phone"
            type="tel"
            label="手机号"
            placeholder="请输入11位手机号"
            :error="errors.phone"
            :required="true"
            @blur="validatePhone"
          />

          <!-- 密码输入 -->
          <BaseInput
            v-model="form.password"
            type="password"
            label="密码"
            placeholder="请输入密码（6-20位）"
            :error="errors.password"
            :required="true"
            @blur="validatePassword"
          />

          <!-- 登录按钮 -->
          <BaseButton
            type="submit"
            variant="primary"
            size="lg"
            :loading="loading"
            :disabled="loading"
            class="w-full"
          >
            {{ loading ? '登录中...' : '登录' }}
          </BaseButton>
        </form>

        <!-- 切换到注册 -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            还没有账号？
            <button
              @click="goToRegister"
              class="text-primary hover:text-blue-700 font-medium transition-colors duration-200"
            >
              立即注册
            </button>
          </p>
        </div>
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
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import BaseInput from '../../components/common/BaseInput.vue'
import BaseButton from '../../components/common/BaseButton.vue'
import Toast from '../../components/common/Toast.vue'
import { getPhoneError, getPasswordError } from '../../utils/validators'
import { validateToken } from '../../utils/tokenValidator'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  phone: '',
  password: ''
})

const errors = reactive({
  phone: '',
  password: ''
})

const loading = ref(false)
const checking = ref(true) // 检查 token 状态

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 验证手机号
const validatePhone = () => {
  errors.phone = getPhoneError(form.phone)
}

// 验证密码
const validatePassword = () => {
  errors.password = getPasswordError(form.password)
}

// 验证整个表单
const validateForm = () => {
  validatePhone()
  validatePassword()
  return !errors.phone && !errors.password
}

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 检查现有 token 并自动登录
const checkExistingToken = async () => {
  checking.value = true
  
  try {
    // 从 localStorage 恢复认证状态
    authStore.loadUserFromStorage()
    
    const token = authStore.token
    const user = authStore.user
    
    // 如果有 token 且有效
    if (token && validateToken(token) && user) {
      console.log('Found valid token, auto-redirecting...')
      
      // 根据用户状态决定跳转目标
      let targetRoute = '/dashboard'
      
      if (!user.shopId) {
        // 没有店铺
        if (user.isOwner) {
          targetRoute = '/create-shop'
        } else {
          targetRoute = '/add-shop'
        }
      }
      
      // 自动跳转
      await router.push(targetRoute)
    } else {
      // token 无效或不存在，清理状态
      if (token) {
        console.log('Token is invalid or expired, clearing...')
        authStore.logout()
      }
    }
  } catch (error) {
    console.error('Error checking token:', error)
  } finally {
    checking.value = false
  }
}

// 处理表单提交
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  loading.value = true

  try {
    const result = await authStore.login({
      phone: form.phone,
      password: form.password
    })

    if (result.success) {
      showToast('登录成功', 'success')
      
      // 根据用户状态决定跳转目标
      const user = authStore.user
      let targetRoute = '/dashboard'
      
      if (!user.shopId) {
        // 没有店铺
        if (user.isOwner) {
          targetRoute = '/create-shop'
        } else {
          targetRoute = '/add-shop'
        }
      }
      
      // 立即跳转，不延迟
      await router.push(targetRoute)
    } else {
      showToast(result.message || '登录失败', 'error')
    }
  } catch (error) {
    showToast(error.message || '登录失败，请稍后重试', 'error')
  } finally {
    loading.value = false
  }
}

// 跳转到注册页面
const goToRegister = () => {
  router.push('/register')
}

// 页面加载时检查 token
onMounted(() => {
  checkExistingToken()
})
</script>
