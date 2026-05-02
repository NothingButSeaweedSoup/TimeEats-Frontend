<template>
  <div class="page">
    <div class="page-hd"><h2>修改信息</h2></div>
    <el-card shadow="never" class="form-card">
      <el-form :model="form" label-width="80px" label-position="top" @submit.prevent="submit">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="昵称">
              <el-input v-model="form.name" placeholder="昵称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号">
              <el-input v-model="form.phone" placeholder="手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="角色">
              <el-input v-model="form.role" placeholder="角色" disabled />
              <div class="form-hint">角色由店主在员工管理中修改</div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item>
          <el-button type="primary" @click="submit" :loading="loading">保存修改</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'

const authStore = useAuthStore()
const loading = ref(false)
const form = reactive({ name: '', phone: '', role: '' })

onMounted(() => {
  resetForm()
})

function resetForm() {
  form.name = authStore.user?.name || ''
  form.phone = authStore.user?.phone || ''
  form.role = authStore.user?.role || ''
}

async function submit() {
  if (!form.name.trim()) { ElMessage.warning('昵称不能为空'); return }
  loading.value = true
  try {
    const res = await request({ url: '/api/user/profile', method: 'put', data: { name: form.name, phone: form.phone } })
    if (res.code === 200) {
      ElMessage.success('修改成功')
      authStore.user.name = form.name
      authStore.user.phone = form.phone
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
.form-hint { font-size: 0.72rem; color: #94a3b8; margin-top: 0.25rem; }
</style>
