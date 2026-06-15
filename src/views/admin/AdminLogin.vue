<template>
  <div class="auth-page">
    <AuroraBackground />

    <div class="auth-card" style="max-width: 420px">
      <div class="flex flex-col items-center gap-2 mb-8">
        <img src="/Logo_Cyan.png" alt="适时而食" style="width:64px;height:64px;object-fit:contain" />
        <h1 style="color:#0f172a;font-size:1.5rem;font-weight:700;margin:0">适时而食</h1>
        <p style="color:#94a3b8;font-size:0.8rem;margin:0">平台管理后台</p>
      </div>

      <h2 style="color:#1e293b;font-size:1.1rem;font-weight:600;margin-bottom:1.5rem">管理员登录</h2>

      <el-form :model="form" ref="formRef" label-position="top" @submit.prevent="handleSubmit">
        <el-form-item label="手机号" :error="errors.phone">
          <el-input v-model="form.phone" type="tel" placeholder="请输入手机号" size="large" :prefix-icon="Phone" />
        </el-form-item>
        <el-form-item label="密码" :error="errors.password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" size="large" show-password :prefix-icon="Lock" />
        </el-form-item>
        <el-form-item style="margin-top: 1.5rem; margin-bottom: 0">
          <el-button class="auth-btn-primary" native-type="submit" :loading="loading" @click="handleSubmit">
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <p style="text-align:center;margin-top:1.25rem;font-size:0.85rem;color:#94a3b8">
        <el-button link @click="router.push('/login')" style="color:#0891b2;font-size:0.85rem;padding:0;font-weight:600">
          返回用户登录
        </el-button>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminAuthStore } from '../../stores/adminAuth'
import { ElMessage } from 'element-plus'
import { Phone, Lock } from '@element-plus/icons-vue'
import AuroraBackground from '../../components/common/AuroraBackground.vue'

const router = useRouter()
const adminAuthStore = useAdminAuthStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({ phone: '', password: '' })
const errors = reactive({ phone: '', password: '' })

const handleSubmit = async () => {
  errors.phone = form.phone ? '' : '请输入手机号'
  errors.password = form.password ? '' : '请输入密码'
  if (errors.phone || errors.password) return

  loading.value = true
  try {
    const result = await adminAuthStore.login({ phone: form.phone, password: form.password })
    if (result.success) {
      ElMessage.success('登录成功')
      router.push('/admin/dashboard')
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (e) {
    ElMessage.error(e.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.auth-card {
  background: white;
  border-radius: 1rem;
  padding: 2.5rem 2rem;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
  width: 100%;
  position: relative;
  z-index: 10;
}
.auth-btn-primary {
  width: 100%;
  height: 44px;
  font-size: 0.95rem;
  font-weight: 600;
  background: linear-gradient(135deg, #0891b2, #06b6d4);
  border: none;
  color: white;
  border-radius: 0.5rem;
}
.auth-btn-primary:hover {
  background: linear-gradient(135deg, #0e7490, #0891b2);
}
</style>
