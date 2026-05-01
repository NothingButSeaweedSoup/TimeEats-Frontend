<template>
  <div class="page-shell">
    <!-- 顶部栏 -->
    <header class="shell-header">
      <div class="flex items-center gap-3">
        <img src="/Logo_Cyan.png" alt="适时而食" class="w-9 h-9" />
        <div>
          <p class="font-semibold text-slate-800" style="font-size:0.95rem">适时而食</p>
          <p class="text-xs text-slate-400">加入商铺</p>
        </div>
      </div>
      <el-button size="small" plain @click="handleLogout">退出账号</el-button>
    </header>

    <!-- 主内容 -->
    <div class="shell-body">
      <div class="shell-grid">

        <!-- 左侧：表单 -->
        <el-card shadow="never" class="shell-card">
          <p class="card-title">输入商铺 ID</p>

          <el-form label-position="top" style="margin-top: 1.25rem">
            <el-form-item label="商铺 ID" :error="errors.shopId">
              <el-input
                v-model="form.shopId"
                type="number"
                placeholder="请输入您要加入的商铺 ID"
                :disabled="shopInfo !== null"
                @blur="validateShopId"
              />
            </el-form-item>

            <el-form-item v-if="shopInfo" label="商铺联系电话" :error="errors.shopPhone">
              <el-input
                v-model="form.shopPhone"
                placeholder="请输入商铺联系电话以验证身份"
                @blur="validateShopPhone"
              />
            </el-form-item>

            <el-alert v-if="!shopInfo" type="info" :closable="false" show-icon style="margin-bottom: 1rem">
              请向您的店主询问商铺 ID，输入后点击查询确认商铺信息。
            </el-alert>

            <el-alert v-if="shopInfo" type="warning" :closable="false" show-icon style="margin-bottom: 1rem">
              请输入商铺联系电话以验证您的身份，确保您是该商铺的员工。
            </el-alert>

            <div class="flex flex-col gap-2">
              <el-button v-if="!shopInfo" style="width:100%" :loading="searching" @click="handleSearch">
                查询商铺信息
              </el-button>
              <el-button v-if="shopInfo" style="width:100%" @click="handleReset">重新查询</el-button>
              <el-button v-if="shopInfo" type="primary" style="width:100%" :loading="loading" @click="handleConfirm">
                确认加入商铺
              </el-button>
            </div>
          </el-form>
        </el-card>

        <!-- 右侧：商铺信息 -->
        <el-card shadow="never" class="shell-card">
          <p class="card-title">商铺信息</p>

          <div v-if="!shopInfo && !searching" class="empty-state">
            <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p class="text-sm text-slate-400">请先查询商铺信息</p>
          </div>

          <div v-if="searching" class="empty-state">
            <el-icon class="is-loading" style="font-size:2rem; color:#0891b2"><Loading /></el-icon>
            <p class="text-sm text-slate-400 mt-2">查询中...</p>
          </div>

          <div v-if="shopInfo && !searching">
            <div class="shop-info-box">
              <div>
                <p class="info-label">商铺 ID</p>
                <p class="info-value">{{ shopInfo.id }}</p>
              </div>
              <div>
                <p class="info-label">商铺名称</p>
                <p class="info-value">{{ shopInfo.shopName }}</p>
              </div>
            </div>
            <el-alert type="success" :closable="false" show-icon style="margin-top:1rem">
              查询成功，请确认信息无误后输入联系电话并加入。
            </el-alert>
          </div>
        </el-card>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { getRequiredError } from '../../utils/validators'
import { getShopList, updateUserShop } from '../../api/shop'

const router = useRouter()
const authStore = useAuthStore()

const shopInfo = ref(null)
const form = reactive({ shopId: '', shopPhone: '' })
const errors = reactive({ shopId: '', shopPhone: '' })
const searching = ref(false)
const loading = ref(false)

const validateShopId = () => {
  errors.shopId = getRequiredError(form.shopId, '商铺ID')
  if (!errors.shopId && (!Number.isInteger(Number(form.shopId)) || Number(form.shopId) <= 0))
    errors.shopId = '请输入有效的商铺ID'
}

const validateShopPhone = () => {
  errors.shopPhone = getRequiredError(form.shopPhone, '商铺联系电话')
  if (!errors.shopPhone && !/^1[3-9]\d{9}$/.test(form.shopPhone))
    errors.shopPhone = '请输入有效的11位手机号'
}

const handleSearch = async () => {
  validateShopId()
  if (errors.shopId) return
  searching.value = true
  shopInfo.value = null
  try {
    const result = await getShopList()
    if (result.code === 200 && result.data) {
      const shop = result.data.find(s => s.id === Number(form.shopId))
      if (shop) { shopInfo.value = shop; ElMessage.success('查询成功') }
      else ElMessage.error('未找到该商铺，请检查商铺ID是否正确')
    } else ElMessage.error('查询失败，请稍后重试')
  } catch (e) { ElMessage.error(e.message || '查询失败') }
  finally { searching.value = false }
}

const handleReset = () => {
  shopInfo.value = null
  form.shopId = ''; form.shopPhone = ''
  errors.shopId = ''; errors.shopPhone = ''
}

const handleConfirm = async () => {
  validateShopId(); validateShopPhone()
  if (errors.shopId || errors.shopPhone) return
  loading.value = true
  try {
    const result = await updateUserShop(Number(form.shopId), form.shopPhone)
    if (result.code === 200) {
      authStore.updateUser({ shopId: Number(form.shopId) })
      ElMessage.success('成功加入商铺')
      setTimeout(() => router.push('/dashboard'), 800)
    } else ElMessage.error(result.message || '加入商铺失败')
  } catch (e) { ElMessage.error(e.message || '加入商铺失败') }
  finally { loading.value = false }
}

const handleLogout = async () => { await authStore.logout(); router.push('/login') }

onMounted(() => {
  if (authStore.isOwner) router.push('/create-shop')
  if (authStore.user?.shopId) router.push('/dashboard')
})
</script>

<style scoped>
.page-shell {
  min-height: 100vh;
  background: #f1f5f9;
  display: flex;
  flex-direction: column;
}

.shell-header {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 1.5rem;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.shell-body {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 2rem 1.5rem;
}

.shell-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
  width: 100%;
  max-width: 860px;
}

.shell-card {
  border: 1px solid #e2e8f0 !important;
  border-radius: 0.875rem !important;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  color: #94a3b8;
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin-bottom: 0.75rem;
  color: #cbd5e1;
}

.shop-info-box {
  background: linear-gradient(135deg, #ecfeff, #cffafe);
  border: 1px solid #a5f3fc;
  border-radius: 0.75rem;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.25rem;
}

.info-label { font-size: 0.78rem; color: #64748b; margin: 0 0 0.25rem; }
.info-value  { font-size: 1.4rem; font-weight: 700; color: #0f172a; margin: 0; }

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .shell-grid { grid-template-columns: 1fr; max-width: 520px; }
  .shell-body { padding: 1.5rem 1rem; }
}
@media (max-width: 640px) {
  .shell-header { padding: 0 0.75rem; height: 52px; }
  .shell-body { padding: 1rem 0.5rem; }
  .card-title { font-size: 1rem; }
  .info-value  { font-size: 1.15rem; }
  .shop-info-box { padding: 1rem; }
}
</style>
