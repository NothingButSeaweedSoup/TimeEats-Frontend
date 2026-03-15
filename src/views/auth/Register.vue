<template>
  <div class="auth-page">
    <AuroraBackground />

    <div class="auth-card" style="max-width: 440px">

      <!-- Logo -->
      <div class="flex flex-col items-center gap-2 mb-8">
        <img src="/Logo_Cyan.png" alt="适时而食" style="width:64px;height:64px;object-fit:contain" />
        <h1 style="color:#0f172a;font-size:1.5rem;font-weight:700;margin:0">适时而食</h1>
        <p style="color:#94a3b8;font-size:0.8rem;margin:0">餐饮店数据管理系统</p>
      </div>

      <h2 style="color:#1e293b;font-size:1.1rem;font-weight:600;margin-bottom:1.5rem">创建账号</h2>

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

        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入您的姓名"
            size="large"
            :prefix-icon="User"
          />
        </el-form-item>

        <el-form-item label="角色" prop="role">
          <el-input
            v-model="form.role"
            placeholder="例如：老板、经理、员工"
            size="large"
            :prefix-icon="Briefcase"
          />
        </el-form-item>

        <el-form-item style="margin-bottom: 1.25rem">
          <el-checkbox v-model="form.isOwner">
            我是店主（拥有店铺管理权限）
          </el-checkbox>
        </el-form-item>

        <el-form-item style="margin-bottom: 0">
          <el-button
            class="auth-btn-primary"
            native-type="submit"
            :loading="loading"
            @click="handleSubmit"
          >
            {{ loading ? '注册中...' : '注册' }}
          </el-button>
        </el-form-item>

      </el-form>

      <p style="text-align:center;margin-top:1.25rem;font-size:0.85rem;color:#94a3b8">
        已有账号？
        <el-button link @click="goToLogin" style="color:#0891b2;font-size:0.85rem;padding:0;font-weight:600">
          立即登录
        </el-button>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { ElMessage } from 'element-plus'
import { Phone, Lock, User, Briefcase } from '@element-plus/icons-vue'
import { getPhoneError, getPasswordError, getRequiredError } from '../../utils/validators'
import AuroraBackground from '../../components/common/AuroraBackground.vue'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({ phone: '', password: '', name: '', role: '', isOwner: false })

const rules = {
  phone: [{ validator: (_, v, cb) => { const e = getPhoneError(v); e ? cb(e) : cb() }, trigger: 'blur' }],
  password: [{ validator: (_, v, cb) => { const e = getPasswordError(v); e ? cb(e) : cb() }, trigger: 'blur' }],
  name: [{
    validator: (_, v, cb) => {
      const e = getRequiredError(v, '姓名') || (v.length > 30 ? '姓名长度不能超过30位' : '')
      e ? cb(e) : cb()
    }, trigger: 'blur'
  }],
  role: [{ validator: (_, v, cb) => { const e = getRequiredError(v, '角色'); e ? cb(e) : cb() }, trigger: 'blur' }]
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    const result = await authStore.register({
      phone: form.phone, password: form.password,
      name: form.name, role: form.role,
      isOwner: form.isOwner, shopId: null
    })
    if (result.success) {
      ElMessage.success('注册成功，请登录')
      setTimeout(() => router.push('/login'), 1500)
    } else {
      ElMessage.error(result.message || '注册失败')
    }
  } catch (e) {
    ElMessage.error(e.message || '注册失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const goToLogin = () => router.push('/login')
</script>
