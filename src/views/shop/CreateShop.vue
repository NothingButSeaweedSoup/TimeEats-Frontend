<template>
  <div class="page-shell">
    <!-- 顶部栏 -->
    <header class="shell-header">
      <div class="flex items-center gap-3">
        <img src="/Logo_Cyan.png" alt="适时而食" class="w-9 h-9" />
        <div>
          <p class="font-semibold text-slate-800" style="font-size:0.95rem">适时而食</p>
          <p class="text-xs text-slate-400">创建商铺</p>
        </div>
      </div>
      <el-button size="small" plain @click="handleLogout">退出账号</el-button>
    </header>

    <!-- 主内容 -->
    <div class="shell-body">
      <div class="shell-grid">

        <!-- 左侧：表单 -->
        <el-card shadow="never" class="shell-card">
          <p class="card-title">商铺信息</p>

          <el-form label-position="top" style="margin-top: 1.25rem">
            <el-form-item label="店铺名称 *" :error="errors.shopName">
              <el-input v-model="form.shopName" placeholder="请输入店铺名称（1-30位）" @blur="validateShopName" />
            </el-form-item>

            <el-form-item label="联系人 *" :error="errors.contactPerson">
              <el-input v-model="form.contactPerson" placeholder="请输入联系人姓名" @blur="validateContactPerson" />
            </el-form-item>

            <el-alert type="info" :closable="false" show-icon style="margin-bottom: 1rem">
              请在右侧地图上选择店铺位置，系统会自动填充地址信息
            </el-alert>

            <el-form-item label="省份" :error="errors.province">
              <el-input v-model="form.province" placeholder="从地图选择后自动填充" @blur="validateProvince" />
            </el-form-item>

            <el-form-item label="城市" :error="errors.city">
              <el-input v-model="form.city" placeholder="从地图选择后自动填充" @blur="validateCity" />
            </el-form-item>

            <el-form-item label="区域" :error="errors.district">
              <el-input v-model="form.district" placeholder="从地图选择后自动填充" @blur="validateDistrict" />
            </el-form-item>

            <el-form-item label="详细地址" :error="errors.detailAddress">
              <el-input v-model="form.detailAddress" placeholder="从地图选择后自动填充，可手动修改" @blur="validateDetailAddress" />
            </el-form-item>

            <el-form-item label="地址补充说明" :error="errors.address">
              <el-input v-model="form.address" placeholder="如：3楼302室、靠近地铁站等" @blur="validateAddress" />
            </el-form-item>

            <div v-if="form.longitude && form.latitude" class="coords-box">
              <span>经度：{{ form.longitude }}</span>
              <span>纬度：{{ form.latitude }}</span>
            </div>

            <el-button type="primary" style="width:100%; margin-top: 0.5rem" :loading="loading" @click="handleSubmit">
              创建商铺
            </el-button>
          </el-form>
        </el-card>

        <!-- 右侧：地图 -->
        <el-card shadow="never" class="shell-card">
          <p class="card-title">选择位置</p>
          <div class="map-container">
            <MapPicker v-model="mapLocation" @addressChange="handleAddressChange" />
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
import { useAuthStore } from '../../stores/auth'
import MapPicker from '../../components/common/MapPicker.vue'
import { getRequiredError } from '../../utils/validators'
import { createShop } from '../../api/shop'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  shopName: '', contactPerson: '',
  province: '', city: '', district: '', detailAddress: '', address: '',
  longitude: null, latitude: null
})
const errors = reactive({
  shopName: '', contactPerson: '', province: '', city: '',
  district: '', detailAddress: '', address: ''
})
const loading = ref(false)
const mapLocation = ref({ lng: 116.397428, lat: 39.90923 })

const handleAddressChange = ({ address, location }) => {
  const parts = parseAddress(address)
  form.province = parts.province
  form.city = parts.city
  form.district = parts.district
  form.detailAddress = address
  form.longitude = location.lng
  form.latitude = location.lat
}

const parseAddress = (address) => {
  const result = { province: '', city: '', district: '' }
  const provinceMatch = address.match(/^(.+?省|.+?自治区|.+?特别行政区)/)
  if (provinceMatch) result.province = provinceMatch[1]
  const cityMatch = address.match(/(省|自治区|特别行政区)(.+?市|.+?自治州)/)
  if (cityMatch) result.city = cityMatch[2]
  else {
    const direct = address.match(/^(北京市|上海市|天津市|重庆市)/)
    if (direct) { result.province = direct[1]; result.city = direct[1] }
  }
  const districtMatch = address.match(/(市|自治州)(.+?区|.+?县|.+?市)/)
  if (districtMatch) result.district = districtMatch[2]
  return result
}

const validateShopName = () => {
  errors.shopName = getRequiredError(form.shopName, '店铺名称')
  if (!errors.shopName && form.shopName.length > 30) errors.shopName = '店铺名称长度不能超过30位'
}
const validateContactPerson = () => {
  errors.contactPerson = getRequiredError(form.contactPerson, '联系人')
  if (!errors.contactPerson && form.contactPerson.length > 30) errors.contactPerson = '联系人姓名长度不能超过30位'
}
const validateProvince    = () => { errors.province    = form.province    && form.province.length    > 30 ? '省份名称长度不能超过30位' : '' }
const validateCity        = () => { errors.city        = form.city        && form.city.length        > 30 ? '城市名称长度不能超过30位' : '' }
const validateDistrict    = () => { errors.district    = form.district    && form.district.length    > 30 ? '区域名称长度不能超过30位' : '' }
const validateDetailAddress = () => { errors.detailAddress = form.detailAddress && form.detailAddress.length > 100 ? '详细地址长度不能超过100位' : '' }
const validateAddress     = () => { errors.address     = form.address     && form.address.length     > 200 ? '地址补充说明长度不能超过200位' : '' }

const handleSubmit = async () => {
  validateShopName(); validateContactPerson()
  validateProvince(); validateCity(); validateDistrict()
  validateDetailAddress(); validateAddress()
  if (!form.longitude || !form.latitude) { ElMessage.warning('请在地图上选择店铺位置'); return }
  if (errors.shopName || errors.contactPerson) return

  loading.value = true
  try {
    const result = await createShop({
      shopName: form.shopName, contactPerson: form.contactPerson,
      province: form.province || null, city: form.city || null,
      district: form.district || null, detailAddress: form.detailAddress || null,
      address: form.address || null, longitude: form.longitude, latitude: form.latitude
    })
    if (result.code === 200) {
      authStore.updateUser({ shopId: result.data.id })
      ElMessage.success('商铺创建成功')
      setTimeout(() => router.push('/dashboard'), 800)
    } else ElMessage.error(result.message || '创建商铺失败')
  } catch (e) { ElMessage.error(e.message || '创建商铺失败') }
  finally { loading.value = false }
}

const handleLogout = async () => { await authStore.logout(); router.push('/login') }

onMounted(() => {
  if (!authStore.isOwner) router.push('/add-shop')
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
  max-width: 1000px;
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

.coords-box {
  display: flex;
  gap: 1.5rem;
  font-size: 0.75rem;
  color: #94a3b8;
  background: #f8fafc;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.5rem;
}

/* ===== 响应式 ===== */
.map-container { margin-top: 1.25rem; }
@media (min-width: 901px) { .map-container { height: 560px; } }
@media (max-width: 900px) {
  .shell-grid { grid-template-columns: 1fr; max-width: 520px; }
  .shell-body { padding: 1.5rem 1rem; }
  .map-container { height: 400px; margin-top: 1rem; }
}
@media (max-width: 640px) {
  .shell-header { padding: 0 0.75rem; height: 52px; }
  .shell-body { padding: 1rem 0.5rem; }
  .card-title { font-size: 1rem; }
  .coords-box { flex-direction: column; gap: 0.25rem; }
  .map-container { height: 320px; }
}
</style>
