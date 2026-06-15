<template>
  <div class="auth-page">
    <AuroraBackground />

    <!-- Token 检查中 -->
    <div v-if="checking" class="flex flex-col items-center gap-4 z-10">
      <img src="/Logo_Cyan.png" alt="适时而食" class="w-16 h-16 animate-pulse" />
      <el-icon class="is-loading" style="font-size: 2rem; color: #06b6d4"><Loading /></el-icon>
      <p style="color: rgba(255,255,255,0.6); font-size: 0.9rem">正在验证登录状态...</p>
    </div>

    <!-- 登录卡片 -->
    <div v-else class="auth-card">

      <!-- Logo -->
      <div class="flex flex-col items-center gap-2 mb-8">
        <img src="/Logo_Cyan.png" alt="适时而食" style="width:64px;height:64px;object-fit:contain" />
        <h1 style="color:#0f172a;font-size:1.5rem;font-weight:700;margin:0">适时而食</h1>
        <p style="color:#94a3b8;font-size:0.8rem;margin:0">餐饮数据分析平台</p>
      </div>

      <h2 style="color:#1e293b;font-size:1.1rem;font-weight:600;margin-bottom:1.5rem">登录账号</h2>

      <el-form :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent="handleSubmit">

        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="form.phone"
            type="tel"
            placeholder="请输入11位手机号"
            size="large"
            :prefix-icon="Phone"
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码（6-20位）"
            size="large"
            show-password
            :prefix-icon="Lock"
          />
        </el-form-item>

        <el-form-item style="margin-top: 1.5rem; margin-bottom: 0">
          <el-button
            class="auth-btn-primary"
            native-type="submit"
            :loading="loading"
            @click="handleSubmit"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>

      </el-form>

      <p style="text-align:center;margin-top:1.25rem;font-size:0.85rem;color:#94a3b8">
        还没有账号？
        <el-button link @click="goToRegister" style="color:#0891b2;font-size:0.85rem;padding:0;font-weight:600">
          立即注册
        </el-button>
      </p>

      <p style="text-align:center;margin-top:0.5rem;font-size:0.85rem;color:#94a3b8">
        <el-button link @click="router.push('/admin/login')" style="color:#94a3b8;font-size:0.85rem;padding:0">
          管理员登录
        </el-button>
      </p>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { ElMessage } from 'element-plus'
import { Phone, Lock, Loading } from '@element-plus/icons-vue'
import { validateToken } from '../../utils/tokenValidator'
import { getPhoneError, getPasswordError } from '../../utils/validators'
import AuroraBackground from '../../components/common/AuroraBackground.vue'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref(null)
const loading = ref(false)
const checking = ref(true)

const form = reactive({ phone: '', password: '' })

const rules = {
  phone: [{ validator: (_, v, cb) => { const e = getPhoneError(v); e ? cb(e) : cb() }, trigger: 'blur' }],
  password: [{ validator: (_, v, cb) => { const e = getPasswordError(v); e ? cb(e) : cb() }, trigger: 'blur' }]
}

const checkExistingToken = async () => {
  try {
    authStore.loadUserFromStorage()
    const { token, user } = authStore
    if (token && validateToken(token) && user) {
      const target = !user.shopId ? (user.isOwner ? '/create-shop' : '/add-shop') : '/dashboard'
      await router.push(target)
    } else {
      if (token) authStore.logout()
    }
  } catch (e) {
    console.error(e)
  } finally {
    checking.value = false
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    const result = await authStore.login({ phone: form.phone, password: form.password })
    if (result.success) {
      ElMessage.success('登录成功')
      const { user } = authStore
      const target = !user.shopId ? (user.isOwner ? '/create-shop' : '/add-shop') : '/dashboard'
      await router.push(target)
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (e) {
    ElMessage.error(e.message || '登录失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const goToRegister = () => router.push('/register')

onMounted(checkExistingToken)
</script>
