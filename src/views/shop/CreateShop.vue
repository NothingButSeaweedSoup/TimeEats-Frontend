<template>
  <div class="min-h-screen bg-background">
    <!-- 顶部导航栏 -->
    <div class="bg-white border-b border-gray-200 px-6 py-4">
      <div class="max-w-7xl mx-auto flex justify-between items-center">
        <div class="flex items-center space-x-3">
          <img src="/Logo_Cyan.png" alt="适时而食" class="w-10 h-10" />
          <div>
            <h1 class="text-xl font-bold text-text">适时而食</h1>
            <p class="text-xs text-gray-600">创建商铺</p>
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

    <!-- 主内容区域 - 左右布局 -->
    <div class="max-w-7xl mx-auto p-6">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 左侧：表单 -->
        <div class="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <h2 class="text-2xl font-semibold text-text mb-6">商铺信息</h2>
          
          <form @submit.prevent="handleSubmit" class="space-y-5">
            <!-- 店铺名称 -->
            <BaseInput
              v-model="form.shopName"
              type="text"
              label="店铺名称"
              placeholder="请输入店铺名称（1-30位）"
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

            <!-- 地址信息提示 -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p class="text-sm text-blue-800">
                <span class="font-medium">提示：</span>
                请在右侧地图上选择店铺位置，系统会自动填充地址信息
              </p>
            </div>

            <!-- 省份 -->
            <BaseInput
              v-model="form.province"
              type="text"
              label="省份"
              placeholder="从地图选择后自动填充"
              :error="errors.province"
              @blur="validateProvince"
            />

            <!-- 城市 -->
            <BaseInput
              v-model="form.city"
              type="text"
              label="城市"
              placeholder="从地图选择后自动填充"
              :error="errors.city"
              @blur="validateCity"
            />

            <!-- 区域 -->
            <BaseInput
              v-model="form.district"
              type="text"
              label="区域"
              placeholder="从地图选择后自动填充"
              :error="errors.district"
              @blur="validateDistrict"
            />

            <!-- 详细地址 -->
            <BaseInput
              v-model="form.detailAddress"
              type="text"
              label="详细地址"
              placeholder="从地图选择后自动填充，可手动修改"
              :error="errors.detailAddress"
              @blur="validateDetailAddress"
            />

            <!-- 地址补充说明 -->
            <BaseInput
              v-model="form.address"
              type="text"
              label="地址补充说明"
              placeholder="如：3楼302室、靠近地铁站等"
              :error="errors.address"
              @blur="validateAddress"
            />

            <!-- 经纬度显示 -->
            <div v-if="form.longitude && form.latitude" class="text-xs text-gray-500 bg-gray-50 p-3 rounded">
              <div>经度: {{ form.longitude }}</div>
              <div>纬度: {{ form.latitude }}</div>
            </div>

            <!-- 提交按钮 -->
            <BaseButton
              type="submit"
              variant="primary"
              size="lg"
              :loading="loading"
              :disabled="loading"
              class="w-full"
            >
              {{ loading ? '创建中...' : '创建商铺' }}
            </BaseButton>
          </form>
        </div>

        <!-- 右侧：地图 -->
        <div class="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h2 class="text-2xl font-semibold text-text mb-4">选择位置</h2>
          <div class="h-[600px]">
            <MapPicker
              v-model="mapLocation"
              @addressChange="handleAddressChange"
            />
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
import MapPicker from '../../components/common/MapPicker.vue'
import { getRequiredError } from '../../utils/validators'
import { createShop } from '../../api/shop'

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

const errors = reactive({
  shopName: '',
  contactPerson: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  address: ''
})

const loading = ref(false)
const mapLocation = ref({ lng: 116.397428, lat: 39.90923 }) // 默认北京

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 处理地图地址变化
const handleAddressChange = ({ address, location }) => {
  console.log('=== handleAddressChange 被调用 ===')
  console.log('完整地址:', address)
  console.log('经纬度:', location)
  
  // 解析地址信息
  const addressParts = parseAddress(address)
  console.log('解析后的地址:', addressParts)
  
  form.province = addressParts.province
  form.city = addressParts.city
  form.district = addressParts.district
  form.detailAddress = address
  form.longitude = location.lng
  form.latitude = location.lat
  
  console.log('表单数据已更新:', {
    province: form.province,
    city: form.city,
    district: form.district,
    detailAddress: form.detailAddress,
    longitude: form.longitude,
    latitude: form.latitude
  })
}

// 解析地址字符串
const parseAddress = (address) => {
  const result = {
    province: '',
    city: '',
    district: ''
  }

  // 简单的地址解析逻辑
  const provinceMatch = address.match(/^(.+?省|.+?自治区|.+?特别行政区)/)
  if (provinceMatch) {
    result.province = provinceMatch[1]
  }

  const cityMatch = address.match(/(省|自治区|特别行政区)(.+?市|.+?自治州)/)
  if (cityMatch) {
    result.city = cityMatch[2]
  } else {
    // 直辖市情况
    const directCityMatch = address.match(/^(北京市|上海市|天津市|重庆市)/)
    if (directCityMatch) {
      result.province = directCityMatch[1]
      result.city = directCityMatch[1]
    }
  }

  const districtMatch = address.match(/(市|自治州)(.+?区|.+?县|.+?市)/)
  if (districtMatch) {
    result.district = districtMatch[2]
  }

  return result
}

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

// 验证省份
const validateProvince = () => {
  if (form.province && form.province.length > 30) {
    errors.province = '省份名称长度不能超过30位'
  } else {
    errors.province = ''
  }
}

// 验证城市
const validateCity = () => {
  if (form.city && form.city.length > 30) {
    errors.city = '城市名称长度不能超过30位'
  } else {
    errors.city = ''
  }
}

// 验证区域
const validateDistrict = () => {
  if (form.district && form.district.length > 30) {
    errors.district = '区域名称长度不能超过30位'
  } else {
    errors.district = ''
  }
}

// 验证详细地址
const validateDetailAddress = () => {
  if (form.detailAddress && form.detailAddress.length > 100) {
    errors.detailAddress = '详细地址长度不能超过100位'
  } else {
    errors.detailAddress = ''
  }
}

// 验证地址补充说明
const validateAddress = () => {
  if (form.address && form.address.length > 200) {
    errors.address = '地址补充说明长度不能超过200位'
  } else {
    errors.address = ''
  }
}

// 验证整个表单
const validateForm = () => {
  validateShopName()
  validateContactPerson()
  validateProvince()
  validateCity()
  validateDistrict()
  validateDetailAddress()
  validateAddress()
  
  if (!form.longitude || !form.latitude) {
    showToast('请在地图上选择店铺位置', 'warning')
    return false
  }
  
  return !errors.shopName && !errors.contactPerson && !errors.address
}

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 处理表单提交
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  loading.value = true

  const submitData = {
    shopName: form.shopName,
    contactPerson: form.contactPerson,
    province: form.province || null,
    city: form.city || null,
    district: form.district || null,
    detailAddress: form.detailAddress || null,
    address: form.address || null,
    longitude: form.longitude,
    latitude: form.latitude
  }
  
  console.log('=== 提交商铺数据 ===')
  console.log('提交的数据:', submitData)

  try {
    const result = await createShop(submitData)
    
    console.log('创建商铺响应:', result)

    if (result.code === 200) {
      showToast('商铺创建成功', 'success')
      
      // 更新用户信息中的shopId
      const shopId = result.data.id
      authStore.updateUser({ shopId })
      
      // 延迟跳转到仪表板
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } else {
      showToast(result.message || '创建商铺失败', 'error')
    }
  } catch (error) {
    console.error('创建商铺错误:', error)
    showToast(error.message || '创建商铺失败，请稍后重试', 'error')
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
  // 如果用户不是店主，跳转到添加商铺页面
  if (!authStore.isOwner) {
    router.push('/add-shop')
  }
  
  // 如果用户已经有店铺ID，跳转到仪表板
  if (authStore.user?.shopId) {
    router.push('/dashboard')
  }
})
</script>
