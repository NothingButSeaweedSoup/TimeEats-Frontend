<template>
  <div class="min-h-screen bg-background">
    <!-- 顶部导航栏 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="max-w-7xl mx-auto flex justify-between items-center">
        <div class="flex items-center space-x-3">
          <img src="/Logo_Cyan.png" alt="适时而食" class="w-10 h-10" />
          <div>
            <h1 class="text-xl font-bold text-text">适时而食</h1>
            <p class="text-xs text-gray-600">加入商铺</p>
          </div>
        </div>
        <button
          @click="handleLogout"
          class="text-sm text-gray-600 hover:text-red-600 transition-colors duration-200"
          title="退出登录"
        >
          退出账号
        </button>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="max-w-7xl mx-auto p-6">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 左侧：输入表单 -->
        <div class="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <h2 class="text-2xl font-semibold text-text mb-6">输入商铺ID</h2>
          
          <div class="space-y-5">
            <!-- 商铺ID输入 -->
            <BaseInput
              v-model="form.shopId"
              type="number"
              label="商铺ID"
              placeholder="请输入您要加入的商铺ID"
              :error="errors.shopId"
              :required="true"
              :disabled="shopInfo !== null"
              @blur="validateShopId"
            />

            <!-- 商铺联系电话输入（查询成功后显示） -->
            <BaseInput
              v-if="shopInfo"
              v-model="form.shopPhone"
              type="tel"
              label="商铺联系电话"
              placeholder="请输入商铺联系电话以验证身份"
              :error="errors.shopPhone"
              :required="true"
              @blur="validateShopPhone"
            />

            <!-- 提示信息 -->
            <div v-if="!shopInfo" class="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p class="text-sm text-blue-800">
                请向您的店主询问商铺ID，输入后点击查询确认商铺信息。
              </p>
            </div>

            <div v-if="shopInfo" class="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p class="text-sm text-amber-800">
                请输入商铺联系电话以验证您的身份，确保您是该商铺的员工。
              </p>
            </div>

            <!-- 操作按钮 -->
            <div class="space-y-3">
              <!-- 查询按钮 -->
              <BaseButton
                v-if="!shopInfo"
                @click="handleSearch"
                variant="secondary"
                size="lg"
                :loading="searching"
                :disabled="searching"
                class="w-full"
              >
                {{ searching ? '查询中...' : '查询商铺信息' }}
              </BaseButton>

              <!-- 重新查询按钮 -->
              <BaseButton
                v-if="shopInfo"
                @click="handleReset"
                variant="secondary"
                size="lg"
                class="w-full"
              >
                重新查询
              </BaseButton>

              <!-- 加入按钮 -->
              <BaseButton
                v-if="shopInfo"
                @click="handleConfirm"
                variant="primary"
                size="lg"
                :loading="loading"
                :disabled="loading"
                class="w-full"
              >
                {{ loading ? '加入中...' : '确认加入商铺' }}
              </BaseButton>
            </div>

            <!-- 未查询提示 -->
            <div v-if="!shopInfo && !searching" class="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p class="text-sm text-gray-600 text-center">
                请先查询商铺信息，确认无误后再加入
              </p>
            </div>
          </div>
        </div>

        <!-- 右侧：商铺信息 -->
        <div class="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <h2 class="text-2xl font-semibold text-text mb-6">商铺信息</h2>
          
          <!-- 未查询状态 -->
          <div v-if="!shopInfo && !searching" class="flex items-center justify-center h-64">
            <div class="text-center text-gray-400">
              <svg class="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <p class="text-sm">请先查询商铺信息</p>
            </div>
          </div>

          <!-- 查询中状态 -->
          <div v-if="searching" class="flex items-center justify-center h-64">
            <div class="text-center">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p class="text-gray-600">查询中...</p>
            </div>
          </div>

          <!-- 商铺信息展示 -->
          <div v-if="shopInfo && !searching" class="space-y-4">
            <div class="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
              <div class="space-y-4">
                <div>
                  <label class="text-sm text-gray-600">商铺ID</label>
                  <p class="text-2xl font-bold text-gray-900">{{ shopInfo.id }}</p>
                </div>
                <div>
                  <label class="text-sm text-gray-600">商铺名称</label>
                  <p class="text-xl font-semibold text-gray-900">{{ shopInfo.shopName }}</p>
                </div>
              </div>
            </div>

            <!-- 确认提示 -->
            <div class="p-4 bg-green-50 rounded-lg border border-green-200">
              <div class="flex items-start">
                <svg class="w-5 h-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                <div>
                  <p class="text-sm font-medium text-green-800">查询成功</p>
                  <p class="text-sm text-green-700 mt-1">请确认以上信息是否正确，确认后点击"确认加入商铺"按钮</p>
                </div>
              </div>
            </div>
          </div>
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
import BaseInput from '../../components/common/BaseInput.vue'
import BaseButton from '../../components/common/BaseButton.vue'
import Toast from '../../components/common/Toast.vue'
import { getRequiredError } from '../../utils/validators'
import { getShopList, updateUserShop } from '../../api/shop'

const router = useRouter()
const authStore = useAuthStore()

const shopInfo = ref(null)

const form = reactive({
  shopId: '',
  shopPhone: ''
})

const errors = reactive({
  shopId: '',
  shopPhone: ''
})

const searching = ref(false)
const loading = ref(false)

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 验证商铺ID
const validateShopId = () => {
  errors.shopId = getRequiredError(form.shopId, '商铺ID')
  if (!errors.shopId && (!Number.isInteger(Number(form.shopId)) || Number(form.shopId) <= 0)) {
    errors.shopId = '请输入有效的商铺ID'
  }
}

// 验证商铺联系电话
const validateShopPhone = () => {
  errors.shopPhone = getRequiredError(form.shopPhone, '商铺联系电话')
  if (!errors.shopPhone && !/^1[3-9]\d{9}$/.test(form.shopPhone)) {
    errors.shopPhone = '请输入有效的11位手机号'
  }
}

// 验证整个表单
const validateForm = () => {
  validateShopId()
  return !errors.shopId
}

// 验证加入表单（包括电话）
const validateJoinForm = () => {
  validateShopId()
  validateShopPhone()
  return !errors.shopId && !errors.shopPhone
}

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 查询商铺信息
const handleSearch = async () => {
  if (!validateForm()) {
    return
  }

  searching.value = true
  shopInfo.value = null // 清空之前的查询结果

  try {
    // 调用公开API获取所有商铺列表
    const result = await getShopList()
    
    if (result.code === 200 && result.data) {
      // 在列表中查找对应ID的商铺
      const shop = result.data.find(s => s.id === Number(form.shopId))
      
      if (shop) {
        shopInfo.value = shop
        showToast('查询成功，请输入商铺联系电话', 'success')
      } else {
        showToast('未找到该商铺，请检查商铺ID是否正确', 'error')
      }
    } else {
      showToast('查询失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('查询商铺错误:', error)
    showToast(error.message || '查询失败，请稍后重试', 'error')
  } finally {
    searching.value = false
  }
}

// 重置查询
const handleReset = () => {
  shopInfo.value = null
  form.shopId = ''
  form.shopPhone = ''
  errors.shopId = ''
  errors.shopPhone = ''
}

// 确认加入商铺
const handleConfirm = async () => {
  if (!shopInfo.value) {
    showToast('请先查询商铺信息', 'warning')
    return
  }

  if (!validateJoinForm()) {
    return
  }

  loading.value = true

  try {
    // 调用API加入商铺，传递shopId和shopPhone
    const result = await updateUserShop(Number(form.shopId), form.shopPhone)
    
    if (result.code === 200) {
      // 更新本地用户信息
      authStore.updateUser({ shopId: Number(form.shopId) })
      
      showToast('成功加入商铺', 'success')
      
      // 延迟跳转到仪表板
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } else {
      showToast(result.message || '加入商铺失败', 'error')
    }
  } catch (error) {
    console.error('加入商铺错误:', error)
    showToast(error.message || '加入商铺失败，请稍后重试', 'error')
  } finally {
    loading.value = false
  }
}

// 处理登出
const handleLogout = async () => {
  await authStore.logout()
  // 直接跳转到登录页，不显示Toast避免路由守卫干扰
  router.push('/login')
}

// 页面加载时检查用户状态
onMounted(() => {
  // 如果用户是店主，跳转到创建商铺页面
  if (authStore.isOwner) {
    router.push('/create-shop')
  }
  
  // 如果用户已经有店铺ID，跳转到仪表板
  if (authStore.user?.shopId) {
    router.push('/dashboard')
  }
})
</script>
