<template>
  <div class="page">
    <div class="page-hd"><h2>退出店铺</h2></div>
    <el-card shadow="never" class="form-card">
      <div class="leave-content">
        <div class="leave-icon">⚠️</div>
        <p class="leave-warn">退出店铺后，您将无法访问该店铺的任何数据。如需恢复请联系店主重新添加。</p>
        <el-button type="danger" @click="leave" :loading="loading" size="large">确认退出店铺</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import request from '../../utils/request'

const router = useRouter()
const loading = ref(false)

async function leave() {
  try {
    await ElMessageBox.confirm('确定要退出当前店铺吗？此操作不可撤销。', '确认退出', {
      confirmButtonText: '确定退出', cancelButtonText: '取消', type: 'warning'
    })
  } catch { return }
  loading.value = true
  try {
    const res = await request({ url: '/api/user/leave-shop', method: 'post' })
    if (res.code === 200) {
      ElMessage.success('已退出店铺')
      localStorage.removeItem('token')
      router.push('/login')
    } else {
      ElMessage.error(res.msg || '操作失败')
    }
  } catch (e) { ElMessage.error('操作失败') }
  finally { loading.value = false }
}
</script>

<style scoped>
.page { padding: 1.5rem 2.5rem; max-width: 640px; margin: 0 auto; }
.page-hd { text-align: center; margin-bottom: 1.25rem; }
.page-hd h2 { font-size: 1.25rem; font-weight: 600; color: #0f172a; }
.form-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.leave-content { text-align: center; padding: 1rem 0; }
.leave-icon { font-size: 2.5rem; margin-bottom: 1rem; }
.leave-warn { color: #dc2626; font-size: 0.9rem; margin-bottom: 1.5rem; line-height: 1.6; }
</style>
