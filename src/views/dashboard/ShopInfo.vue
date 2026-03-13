<template>
  <div class="p-8">
    <div class="max-w-5xl mx-auto">
      <div class="mb-6 flex items-center justify-between">
        <h1 class="text-2xl font-semibold text-slate-800">商铺信息</h1>
      </div>

      <div v-if="loading" class="bg-white rounded-xl shadow-sm p-12 border border-slate-200 text-center">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-cyan-600 border-t-transparent"></div>
        <p class="text-slate-500 mt-4">加载中...</p>
      </div>

      <div v-else-if="shopInfo" class="space-y-6">
        <!-- 基本信息卡片 -->
        <div class="bg-gradient-to-br from-cyan-50 to-teal-50 rounded-xl shadow-sm border border-cyan-100 overflow-hidden">
          <div class="bg-gradient-to-r from-cyan-600 to-teal-600 px-6 py-4">
            <h2 class="text-lg font-semibold text-white flex items-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              基本信息
            </h2>
          </div>
          <div class="p-6 space-y-4">
            <div class="flex items-start">
              <div class="w-28 text-sm font-medium text-slate-600 pt-1">商铺名称</div>
              <div class="flex-1 text-slate-900 font-semibold text-lg">{{ shopInfo.shopName }}</div>
            </div>
            <div class="flex items-start">
              <div class="w-28 text-sm font-medium text-slate-600 pt-1">联系人</div>
              <div class="flex-1 text-slate-800">{{ shopInfo.contactPerson }}</div>
            </div>
            <div class="flex items-start">
              <div class="w-28 text-sm font-medium text-slate-600 pt-1">联系电话</div>
              <div class="flex-1 text-slate-800 flex items-center">
                <svg class="w-4 h-4 mr-2 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {{ shopInfo.phone }}
              </div>
            </div>
          </div>
        </div>

        <!-- 地址信息卡片 -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-slate-50 px-6 py-4 border-b border-slate-200">
            <h2 class="text-lg font-semibold text-slate-800 flex items-center">
              <svg class="w-5 h-5 mr-2 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              地址信息
            </h2>
          </div>
          <div class="p-6 space-y-4">
            <div class="grid grid-cols-3 gap-4">
              <div>
                <div class="text-xs font-medium text-slate-500 mb-1">省份</div>
                <div class="text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">{{ shopInfo.province || '-' }}</div>
              </div>
              <div>
                <div class="text-xs font-medium text-slate-500 mb-1">城市</div>
                <div class="text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">{{ shopInfo.city || '-' }}</div>
              </div>
              <div>
                <div class="text-xs font-medium text-slate-500 mb-1">地区</div>
                <div class="text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">{{ shopInfo.district || '-' }}</div>
              </div>
            </div>
            <div>
              <div class="text-xs font-medium text-slate-500 mb-1">详细地址</div>
              <div class="text-slate-800 bg-slate-50 px-4 py-3 rounded-lg">{{ shopInfo.detailAddress || '-' }}</div>
            </div>
            <div>
              <div class="text-xs font-medium text-slate-500 mb-1">完整地址</div>
              <div class="text-slate-800 bg-cyan-50 px-4 py-3 rounded-lg border border-cyan-100">{{ shopInfo.address || '-' }}</div>
            </div>
          </div>
        </div>

        <!-- 坐标信息卡片 -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-slate-50 px-6 py-4 border-b border-slate-200">
            <h2 class="text-lg font-semibold text-slate-800 flex items-center">
              <svg class="w-5 h-5 mr-2 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              地理坐标
            </h2>
          </div>
          <div class="p-6">
            <div class="grid grid-cols-2 gap-4">
              <div class="bg-gradient-to-br from-cyan-50 to-cyan-100 px-4 py-4 rounded-lg border border-cyan-200">
                <div class="text-xs font-medium text-cyan-700 mb-1">经度</div>
                <div class="text-slate-900 font-mono text-lg">{{ shopInfo.longitude || '-' }}</div>
              </div>
              <div class="bg-gradient-to-br from-teal-50 to-teal-100 px-4 py-4 rounded-lg border border-teal-200">
                <div class="text-xs font-medium text-teal-700 mb-1">纬度</div>
                <div class="text-slate-900 font-mono text-lg">{{ shopInfo.latitude || '-' }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="bg-white rounded-xl shadow-sm p-12 border border-slate-200 text-center">
        <svg class="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <p class="text-slate-500">暂无商铺信息</p>
      </div>
    </div>

    <!-- Toast 消息提示 -->
    <Toast ref="toastRef" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { getShopDetail } from '../../api/shop'
import Toast from '../../components/common/Toast.vue'

const authStore = useAuthStore()
const toastRef = ref(null)

const shopInfo = ref(null)
const loading = ref(false)

// 加载商铺信息
const loadShopInfo = async () => {
  if (!authStore.user?.shopId) {
    toastRef.value?.show('未找到商铺信息', 'error')
    return
  }

  loading.value = true
  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) {
      shopInfo.value = result.data
    } else {
      toastRef.value?.show(result.message || '加载失败', 'error')
    }
  } catch (error) {
    console.error('加载商铺信息失败:', error)
    toastRef.value?.show('加载失败', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadShopInfo()
})
</script>
