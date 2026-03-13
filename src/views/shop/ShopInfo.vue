<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-cyan-50 p-6">
    <div class="max-w-4xl mx-auto">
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
        <h1 class="text-3xl font-bold text-slate-800">商铺信息更新</h1>
        <p class="text-slate-600 mt-2">更新您的商铺基本信息和位置</p>
      </div>

      <!-- 表单卡片 -->
      <div class="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- 店铺名称 -->
          <BaseInput
            v-model="form.shopName"
            type="text"
            label="店铺名称"
            placeholder="请输入店铺名称"
            :error="errors.shopName"
            :required="true"
            @blur="validateShopName"
          />

          <!-- 联系人 -->
          <BaseInput
            v-model="form.contactPerson"
            type="text"
            label="联系人"
            placeholder="请输入联系人姓名"
            :error="errors.contactPerson"
            :required="true"
            @blur="validateContactPerson"
          />

          <!-- 联系电话（只读，显示当前用户手机号） -->
          <BaseInput
            :model-value="authStore.user?.phone"
            type="tel"
            label="联系电话"
            :disabled="true"
            :required="true"
          />

          <!-- 地图选点 -->
          <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700">
              店铺位置
              <span class="text-red-500">*</span>
            </label>
            <MapPicker
              :initial-location="initialLocation"
              @location-selected="handleLocationSelected"
            />
            <p v-if="errors.location" class="text-sm text-red-500">{{ errors.location }}</p>
          </div>

          <!-- 地址补充说明 -->
          <BaseInput
            v-model="form.address"
            type="text"
            label="地址补充说明"
            placeholder="如门牌号、楼层等详细信息"
          />

          <!-- 按钮组 -->
          <div class="flex space-x-4 pt-4">
            <BaseButton
              type="submit"
              variant="primary"
              size="lg"
              :loading="loading"
              :disabled="loading"
              class="flex-1"
            >
              {{ loading ? '保存中...' : '保存更新' }}
            </BaseButton>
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
          </div>
        </form>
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
import MapPicker from '../../components/common/MapPicker.vue'
import Toast from '../../components/common/Toast.vue'
import { getShopDetail, updateShop } from '../../api/shop'
import { getRequiredError } from '../../utils/validators'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  shopName: '',
  contactPerson: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  address: '',
  longitude: null,
  latitude: null
})

const initialLocation = ref(null)

const errors = reactive({
  shopName: '',
  contactPerson: '',
  location: ''
})

const loading = ref(false)

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 验证店铺名称
const validateShopName = () => {
  errors.shopName = getRequiredError(form.shopName, '店铺名称')
  if (!errors.shopName && form.shopName.length > 30) {
    errors.shopName = '店铺名称长度不能超过30位'
  }
}

// 验证联系人
const validateContactPerson = () => {
  errors.contactPerson = getRequiredError(form.contactPerson, '联系人')
  if (!errors.contactPerson && form.contactPerson.length > 30) {
    errors.contactPerson = '联系人姓名长度不能超过30位'
  }
}

// 验证位置
const validateLocation = () => {
  if (!form.longitude || !form.latitude) {
    errors.location = '请在地图上选择店铺位置'
    return false
  }
  errors.location = ''
  return true
}

// 验证整个表单
const validateForm = () => {
  validateShopName()
  validateContactPerson()
  validateLocation()
  return !errors.shopName && !errors.contactPerson && !errors.location
}

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 处理地图选点
const handleLocationSelected = (location) => {
  form.province = location.province
  form.city = location.city
  form.district = location.district
  form.detailAddress = location.detailAddress
  form.longitude = location.longitude
  form.latitude = location.latitude
  errors.location = ''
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
      const shop = result.data
      form.shopName = shop.shopName || ''
      form.contactPerson = shop.contactPerson || ''
      form.province = shop.province || ''
      form.city = shop.city || ''
      form.district = shop.district || ''
      form.detailAddress = shop.detailAddress || ''
      form.address = shop.address || ''
      form.longitude = shop.longitude
      form.latitude = shop.latitude

      // 设置地图初始位置
      if (shop.longitude && shop.latitude) {
        initialLocation.value = {
          longitude: shop.longitude,
          latitude: shop.latitude,
          address: `${shop.province}${shop.city}${shop.district}${shop.detailAddress}`
        }
      }
    } else {
      showToast('加载店铺信息失败', 'error')
    }
  } catch (error) {
    console.error('加载店铺信息失败:', error)
    showToast('加载店铺信息失败', 'error')
  }
}

// 处理表单提交
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  loading.value = true

  try {
    const result = await updateShop(authStore.user.shopId, {
      shopName: form.shopName,
      contactPerson: form.contactPerson,
      province: form.province,
      city: form.city,
      district: form.district,
      detailAddress: form.detailAddress,
      address: form.address,
      longitude: form.longitude,
      latitude: form.latitude
    })

    if (result.code === 200) {
      showToast('商铺信息更新成功', 'success')
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)
    } else {
      showToast(result.message || '更新失败', 'error')
    }
  } catch (error) {
    console.error('更新失败:', error)
    showToast(error.message || '更新失败，请稍后重试', 'error')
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
    showToast('只有店主可以更新商铺信息', 'error')
    router.push('/dashboard')
    return
  }

  loadShopInfo()
})
</script>
