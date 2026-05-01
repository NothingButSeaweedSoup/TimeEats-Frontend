<template>
  <div class="page-container">
    <h1 class="page-title">商铺注销</h1>
    <p class="page-sub">永久删除您的商铺及所有相关数据</p>

    <el-card shadow="never" class="danger-card">
      <!-- 警告图标 -->
      <div class="warn-icon-wrap">
        <svg class="warn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>

      <!-- 店铺信息 -->
      <el-descriptions v-if="shopInfo" :column="1" border style="margin-bottom:1.5rem">
        <el-descriptions-item label="即将注销的商铺">
          <span class="font-semibold">{{ shopInfo.shopName }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ shopInfo.contactPerson }}</el-descriptions-item>
      </el-descriptions>

      <!-- 警告说明 -->
      <el-alert type="error" :closable="false" show-icon style="margin-bottom:1.5rem;border-radius:0.625rem">
        <template #title>注意事项</template>
        <ul style="margin:0.5rem 0 0;padding-left:1.25rem;line-height:2">
          <li>注销后，商铺的所有数据将被<strong>永久删除</strong>，无法恢复</li>
          <li>包括：销售记录、采购记录、产品信息、供应商信息等</li>
          <li>所有员工将失去对该商铺的访问权限</li>
          <li>此操作<strong>不可撤销</strong></li>
        </ul>
      </el-alert>

      <!-- 确认输入 -->
      <el-form ref="formRef" :model="{ confirmText }" label-position="top">
        <el-form-item :label="`请输入店铺名称「${shopInfo?.shopName || ''}」以确认注销`" :error="confirmError">
          <el-input v-model="confirmText" :placeholder="`请输入：${shopInfo?.shopName || ''}`" size="large" />
        </el-form-item>
        <el-button
          type="danger" size="large" style="width:100%"
          :loading="loading"
          :disabled="!confirmText"
          @click="handleDelete"
        >
          {{ loading ? '注销中...' : '确认注销' }}
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getShopDetail } from '../../api/shop'
import request from '../../utils/request'

const router = useRouter()
const authStore = useAuthStore()
const shopInfo = ref(null)
const confirmText = ref('')
const confirmError = ref('')
const loading = ref(false)

const loadShopInfo = async () => {
  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) shopInfo.value = result.data
  } catch (e) { ElMessage.error('加载失败') }
}

const handleDelete = async () => {
  if (confirmText.value !== shopInfo.value?.shopName) {
    confirmError.value = '店铺名称不匹配，请重新输入'; return
  }
  confirmError.value = ''
  try {
    await ElMessageBox.confirm('您确定要注销商铺吗？此操作不可撤销！', '最终确认', { type: 'error', confirmButtonText: '确认注销', cancelButtonText: '取消', confirmButtonClass: 'el-button--danger' })
  } catch { return }

  loading.value = true
  try {
    const result = await request({ url: `/api/shops/${authStore.user.shopId}`, method: 'delete' })
    if (result.code === 200) {
      ElMessage.success('商铺已成功注销')
      authStore.updateUser({ shopId: null })
      setTimeout(() => router.push(authStore.isOwner ? '/create-shop' : '/add-shop'), 1500)
    } else ElMessage.error(result.message || '注销失败')
  } catch (e) { ElMessage.error('注销失败') } finally { loading.value = false }
}

onMounted(() => {
  if (!authStore.isOwner) { ElMessage.error('只有店主可以注销商铺'); router.push('/dashboard'); return }
  loadShopInfo()
})
</script>

<style scoped>
.page-container { padding: 2rem; max-width: 560px; margin: 0 auto; }
.page-title { font-size: 1.25rem; font-weight: 600; color: #dc2626; margin-bottom: 0.25rem; }
.page-sub { font-size: 0.875rem; color: #94a3b8; margin-bottom: 1.5rem; }
.danger-card { border: 1px solid #fecaca !important; border-radius: 0.875rem !important; }
.warn-icon-wrap { display: flex; justify-content: center; margin-bottom: 1.5rem; }
.warn-icon { width: 56px; height: 56px; color: #dc2626; }
@media (max-width: 640px) {
  .page-container { padding: 0.75rem; }
  .page-title { font-size: 1.1rem; }
}
</style>
