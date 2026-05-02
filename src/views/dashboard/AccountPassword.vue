<template>
  <div class="page">
    <h2>修改密码</h2>
    <el-card shadow="never" class="form-card">
      <el-form :model="form" label-width="120px" @submit.prevent="submit">
        <el-form-item label="旧密码">
          <el-input v-model="form.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="form.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input v-model="form.confirmPassword" type="password" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit" :loading="loading">修改密码</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import request from '../../utils/request'

const router = useRouter()
const loading = ref(false)
const form = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

async function submit() {
  if (!form.oldPassword || !form.newPassword) {
    ElMessage.warning('请填写完整')
    return
  }
  if (form.newPassword !== form.confirmPassword) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }
  loading.value = true
  try {
    const res = await request({ url: '/api/user/password', method: 'put', data: form })
    if (res.code === 200) {
      ElMessage.success('密码修改成功，请重新登录')
      localStorage.removeItem('token')
      router.push('/login')
    } else {
      ElMessage.error(res.msg || '修改失败')
    }
  } catch (e) { ElMessage.error('修改失败') }
  finally { loading.value = false }
}
</script>

<style scoped>
.page { padding: 1.5rem; max-width: 500px; }
.page h2 { font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem; }
.form-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
</style>
