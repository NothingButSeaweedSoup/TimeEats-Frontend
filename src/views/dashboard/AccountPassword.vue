<template>
  <div class="page">
    <div class="page-hd"><h2>修改密码</h2></div>
    <el-card shadow="never" class="form-card">
      <el-form :model="form" label-width="100px" label-position="top" @submit.prevent="submit" style="max-width:400px;margin:0 auto">
        <el-form-item label="旧密码">
          <el-input v-model="form.oldPassword" type="password" show-password placeholder="输入旧密码" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="form.newPassword" type="password" show-password placeholder="至少6位" />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input v-model="form.confirmPassword" type="password" show-password placeholder="再次输入新密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit" :loading="loading">修改密码</el-button>
          <el-button @click="resetForm">重置</el-button>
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

function resetForm() { form.oldPassword = ''; form.newPassword = ''; form.confirmPassword = '' }

async function submit() {
  if (!form.oldPassword || !form.newPassword) { ElMessage.warning('请填写完整'); return }
  if (form.newPassword.length < 6) { ElMessage.warning('新密码至少6位'); return }
  if (form.newPassword !== form.confirmPassword) { ElMessage.warning('两次输入不一致'); return }
  loading.value = true
  try {
    const res = await request({ url: '/api/auth/password', method: 'put', data: { oldPassword: form.oldPassword, newPassword: form.newPassword } })
    if (res.code === 200) {
      ElMessage.success('密码已修改，请重新登录')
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
.page { padding: 1.5rem 2.5rem; max-width: 640px; margin: 0 auto; }
.page-hd { text-align: center; margin-bottom: 1.25rem; }
.page-hd h2 { font-size: 1.25rem; font-weight: 600; color: #0f172a; }
.form-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
</style>
