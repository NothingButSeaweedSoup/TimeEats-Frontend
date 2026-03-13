<template>
  <div class="min-h-screen flex items-center justify-center bg-background px-4 py-12">
    <div class="w-full max-w-md">
      <!-- Logo和标题 -->
      <div class="text-center mb-8">
        <div class="flex justify-center mb-4">
          <img src="/Logo_Cyan.png" alt="适时而食" class="w-20 h-20" />
        </div>
        <h1 class="text-3xl font-bold text-text mb-2">适时而食</h1>
        <p class="text-gray-600">餐饮店数据管理系统</p>
      </div>

      <!-- 注册卡片 -->
      <div class="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
        <h2 class="text-2xl font-semibold text-text mb-6">注册</h2>
        
        <form @submit.prevent="handleSubmit" class="space-y-5">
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

          <!-- 姓名输入 -->
          <BaseInput
            v-model="form.name"
            type="text"
            label="姓名"
            placeholder="请输入您的姓名"
            :error="errors.name"
            :required="true"
            @blur="validateName"
          />

          <!-- 角色输入 -->
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              角色
              <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.role"
              type="text"
              placeholder="例如：老板、经理、员工"
              @blur="validateRole"
              class="w-full h-12 px-4 text-base border rounded-lg transition-all duration-200
                     focus:outline-none focus:ring-3 focus:ring-primary/10 focus:border-primary"
              :class="[
                errors.role 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' 
                  : 'border-gray-300'
              ]"
            />
            <p v-if="errors.role" class="mt-2 text-sm text-red-500" role="alert">
              {{ errors.role }}
            </p>
          </div>

          <!-- 是否店主 -->
          <div class="flex items-center">
            <input
              id="isOwner"
              v-model="form.isOwner"
              type="checkbox"
              class="h-5 w-5 text-primary border-gray-300 rounded focus:ring-primary cursor-pointer"
            />
            <label for="isOwner" class="ml-3 text-sm font-medium text-gray-700 cursor-pointer">
              我是店主（拥有店铺管理权限）
            </label>
          </div>

          <!-- 注册按钮 -->
          <BaseButton
            type="submit"
            variant="primary"
            size="lg"
            :loading="loading"
            :disabled="loading"
            class="w-full"
          >
            {{ loading ? '注册中...' : '注册' }}
          </BaseButton>
        </form>

        <!-- 切换到登录 -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            已有账号？
            <button
              @click="goToLogin"
              class="text-primary hover:text-blue-700 font-medium transition-colors duration-200"
            >
              立即登录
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import BaseInput from '../../components/common/BaseInput.vue'
import BaseButton from '../../components/common/BaseButton.vue'
import Toast from '../../components/common/Toast.vue'
import { getPhoneError, getPasswordError, getRequiredError } from '../../utils/validators'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  phone: '',
  password: '',
  name: '',
  role: '',
  isOwner: false
})

const errors = reactive({
  phone: '',
  password: '',
  name: '',
  role: ''
})

const loading = ref(false)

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

// 验证姓名
const validateName = () => {
  errors.name = getRequiredError(form.name, '姓名')
  if (!errors.name && form.name.length > 30) {
    errors.name = '姓名长度不能超过30位'
  }
}

// 验证角色
const validateRole = () => {
  errors.role = getRequiredError(form.role, '角色')
}

// 验证整个表单
const validateForm = () => {
  validatePhone()
  validatePassword()
  validateName()
  validateRole()
  return !errors.phone && !errors.password && !errors.name && !errors.role
}

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 处理表单提交
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  loading.value = true

  try {
    const result = await authStore.register({
      phone: form.phone,
      password: form.password,
      name: form.name,
      role: form.role,
      isOwner: form.isOwner,
      shopId: null
    })

    if (result.success) {
      showToast('注册成功，请登录', 'success')
      // 延迟跳转到登录页面
      setTimeout(() => {
        router.push('/login')
      }, 1500)
    } else {
      showToast(result.message || '注册失败', 'error')
    }
  } catch (error) {
    showToast(error.message || '注册失败，请稍后重试', 'error')
  } finally {
    loading.value = false
  }
}

// 跳转到登录页面
const goToLogin = () => {
  router.push('/login')
}
</script>
