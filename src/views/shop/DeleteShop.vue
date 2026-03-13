<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-red-50 p-6">
    <div class="max-w-2xl mx-auto">
      <!-- 页面标题 -->
      <div class="mb-6">
        <button
          @click="goBack"
          class="text-slate-600 hover:text-cyan-600 transition-colors mb-4 flex items-center space-x-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span>返回</span>
        </button>
        <h1 class="text-3xl font-bold text-red-600">商铺注销</h1>
        <p class="text-slate-600 mt-2">永久删除您的商铺及所有相关数据</p>
      </div>

      <!-- 警告卡片 -->
      <div class="bg-white rounded-2xl shadow-lg p-8 border-2 border-red-200">
        <!-- 警告图标 -->
        <div class="flex justify-center mb-6">
          <div class="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
            <svg class="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>

        <!-- 店铺信息 -->
        <div v-if="shopInfo" class="mb-6 p-4 bg-slate-50 rounded-lg">
          <h3 class="font-semibold text-slate-800 mb-2">即将注销的商铺：</h3>
          <p class="text-slate-700">店铺名称：{{ shopInfo.shopName }}</p>
          <p class="text-slate-600 text-sm mt-1">联系人：{{ shopInfo.contactPerson }}</p>
        </div>

        <!-- 警告说明 -->
        <div class="mb-6 space-y-3">
          <h3 class="font-bold text-lg text-slate-800">⚠️ 注意事项</h3>
          <ul class="space-y-2 text-slate-700">
            <li class="flex items-start space-x-2">
              <span class="text-red-500 font-bold">•</span>
              <span>注销后，商铺的所有数据将被<span class="font-bold text-red-600">永久删除</span>，无法恢复</span>
            </li>
            <li class="flex items-start space-x-2">
              <span class="text-red-500 font-bold">•</span>
              <span>包括但不限于：销售记录、采购记录、产品信息、供应商信息等</span>
            </li>
            <li class="flex items-start space-x-2">
              <span class="text-red-500 font-bold">•</span>
              <span>所有员工将失去对该商铺的访问权限</span>
            </li>
            <li class="flex items-start space-x-2">
              <span class="text-red-500 font-bold">•</span>
              <span>此操作<span class="font-bold text-red-600">不可撤销</span></span>
            </li>
          </ul>
        </div>

        <!-- 确认输入 -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-slate-700 mb-2">
            请输入店铺名称以确认注销：
            <span class="text-red-500">*</span>
          </label>
          <input
            v-model="confirmText"
            type="text"
            :placeholder="`请输入：${shopInfo?.shopName || ''}`"
            class="w-full h-12 px-4 text-base border rounded-lg transition-all duration-200
                   focus:outline-none focus:ring-3 focus:ring-red-500/10 focus:border-red-500"
            :class="[
              errors.confirmText 
                ? 'border-red-500' 
                : 'border-gray-300'
            ]"
          />
          <p v-if="errors.confirmText" class="mt-2 text-sm text-red-500">
            {{ errors.confirmText }}
          </p>
        </div>

        <!-- 按钮组 -->
        <div class="flex space-x-4">
          <BaseButton
            type="button"
            variant="secondary"
            size="lg"
            @click="goBack"
            :disabled="loading"
            class="flex-1"
          >
            取消
          </BaseButton>
          <button
            @click="handleDelete"
            :disabled="loading || !confirmText"
            class="flex-1 h-12 px-6 rounded-lg font-medium transition-all duration-200
                   bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed
                   focus:outline-none focus:ring-3 focus:ring-red-500/30"
          >
            {{ loading ? '注销中...' : '确认注销' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast消息 -->
    <Toast
      :show="toast.show"
      :message="toast.message"
      :type="toast.type"
      @close="toast.show = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import BaseButton from '../../components/common/BaseButton.vue'
import Toast from '../../components/common/Toast.vue'
import { getShopDetail } from '../../api/shop'
import request from '../../utils/request'

const router = useRouter()
const authStore = useAuthStore()

const shopInfo = ref(null)
const confirmText = ref('')
const loading = ref(false)

const errors = reactive({
  confirmText: ''
})

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 加载店铺信息
const loadShopInfo = async () => {
  if (!authStore.user?.shopId) {
    showToast('未找到店铺信息', 'error')
    router.push('/dashboard')
    return
  }

  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) {
      shopInfo.value = result.data
    } else {
      showToast('加载店铺信息失败', 'error')
    }
  } catch (error) {
    console.error('加载店铺信息失败:', error)
    showToast('加载店铺信息失败', 'error')
  }
}

// 处理删除
const handleDelete = async () => {
  // 验证确认文本
  if (confirmText.value !== shopInfo.value?.shopName) {
    errors.confirmText = '店铺名称不匹配，请重新输入'
    return
  }
  errors.confirmText = ''

  // 二次确认
  if (!confirm('您确定要注销商铺吗？此操作不可撤销！')) {
    return
  }

  loading.value = true

  try {
    const result = await request({
      url: `/api/shops/${authStore.user.shopId}`,
      method: 'delete'
    })

    if (result.code === 200) {
      showToast('商铺已成功注销', 'success')
      
      // 清除用户的shopId
      authStore.updateUser({ shopId: null })
      
      // 延迟跳转
      setTimeout(() => {
        if (authStore.isOwner) {
          router.push('/create-shop')
        } else {
          router.push('/add-shop')
        }
      }, 2000)
    } else {
      showToast(result.message || '注销失败', 'error')
    }
  } catch (error) {
    console.error('注销失败:', error)
    showToast(error.message || '注销失败，请稍后重试', 'error')
  } finally {
    loading.value = false
  }
}

// 返回
const goBack = () => {
  router.push('/dashboard')
}

onMounted(() => {
  // 检查是否为店主
  if (!authStore.isOwner) {
    showToast('只有店主可以注销商铺', 'error')
    router.push('/dashboard')
    return
  }

  loadShopInfo()
})
</script>
