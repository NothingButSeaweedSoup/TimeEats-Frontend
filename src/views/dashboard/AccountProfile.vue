<template>
  <div class="page">
    <h2>修改信息</h2>
    <el-card shadow="never" class="form-card">
      <el-form :model="form" label-width="100px" @submit.prevent="submit">
        <el-form-item label="昵称">
          <el-input v-model="form.name" placeholder="输入新昵称" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="输入新手机号" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit" :loading="loading">保存修改</el-button>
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
const form = reactive({ name: '', phone: '' })

onMounted(() => {
  form.name = authStore.user?.name || ''
  form.phone = authStore.user?.phone || ''
})

async function submit() {
  loading.value = true
  try {
    const res = await request({ url: '/api/user/profile', method: 'put', data: form })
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
.page { padding: 1.5rem; max-width: 500px; }
.page h2 { font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem; }
.form-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
</style>
