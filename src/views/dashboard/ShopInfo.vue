<template>
  <div class="page-container">
    <h1 class="page-title">商铺信息</h1>

    <div v-if="loading" class="flex justify-center py-16">
      <el-skeleton :rows="5" animated style="width:100%" />
    </div>

    <div v-else-if="shopInfo" class="info-grid">
      <!-- 基本信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header-row">
            <svg class="card-icon" style="color:#0891b2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span>基本信息</span>
          </div>
        </template>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="商铺名称">
            <span class="font-semibold text-slate-800">{{ shopInfo.shopName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="联系人">{{ shopInfo.contactPerson }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ shopInfo.phone }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 地址信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header-row">
            <svg class="card-icon" style="color:#0891b2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>地址信息</span>
          </div>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="省份">{{ shopInfo.province || '-' }}</el-descriptions-item>
          <el-descriptions-item label="城市">{{ shopInfo.city || '-' }}</el-descriptions-item>
          <el-descriptions-item label="地区">{{ shopInfo.district || '-' }}</el-descriptions-item>
        </el-descriptions>
        <el-descriptions :column="1" border style="margin-top:1px">
          <el-descriptions-item label="详细地址">{{ shopInfo.detailAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="完整地址">{{ shopInfo.address || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 坐标信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header-row">
            <svg class="card-icon" style="color:#0891b2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span>地理坐标</span>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="经度">
            <span class="font-mono">{{ shopInfo.longitude || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="纬度">
            <span class="font-mono">{{ shopInfo.latitude || '-' }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>
    </div>

    <el-empty v-else description="暂无商铺信息" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { getShopDetail } from '../../api/shop'
import { ElMessage } from 'element-plus'

const authStore = useAuthStore()
const shopInfo = ref(null)
const loading = ref(false)

const loadShopInfo = async () => {
  if (!authStore.user?.shopId) { ElMessage.error('未找到商铺信息'); return }
  loading.value = true
  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) shopInfo.value = result.data
    else ElMessage.error(result.message || '加载失败')
  } catch (e) {
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(loadShopInfo)
</script>

<style scoped>
.page-container { padding: 2rem; max-width: 860px; margin: 0 auto; }
.page-title { font-size: 1.25rem; font-weight: 600; color: #0f172a; margin-bottom: 1.5rem; }
.info-grid { display: flex; flex-direction: column; gap: 1.25rem; }
.info-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.card-header-row { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: #1e293b; }
.card-icon { width: 18px; height: 18px; flex-shrink: 0; }
@media (max-width: 640px) {
  .page-container { padding: 0.75rem; }
  .page-title { font-size: 1.1rem; }
}
</style>
