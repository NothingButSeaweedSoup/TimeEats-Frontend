<template>
  <div class="page-container">
    <h1 class="page-title">商铺信息更新</h1>
    <p class="page-sub">更新您的商铺基本信息和位置</p>

    <el-card shadow="never" class="form-card">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top" @submit.prevent="handleSubmit">

        <el-form-item label="店铺名称" prop="shopName">
          <el-input v-model="form.shopName" placeholder="请输入店铺名称" size="large" />
        </el-form-item>

        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" placeholder="请输入联系人姓名" size="large" />
        </el-form-item>

        <el-form-item label="联系电话">
          <el-input :model-value="authStore.user?.phone" disabled size="large" />
        </el-form-item>

        <el-form-item label="店铺位置" :error="errors.location">
          <MapPicker :initial-location="initialLocation" @location-selected="handleLocationSelected" />
        </el-form-item>

        <el-form-item label="地址补充说明">
          <el-input v-model="form.address" placeholder="如门牌号、楼层等详细信息" size="large" />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary" size="large" style="width:100%;background:linear-gradient(135deg,#0891b2,#06b6d4);border:none"
            :loading="loading" @click="handleSubmit"
          >
            {{ loading ? '保存中...' : '保存更新' }}
          </el-button>
        </el-form-item>

      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import MapPicker from '../../components/common/MapPicker.vue'
import { ElMessage } from 'element-plus'
import { getShopDetail, updateShop } from '../../api/shop'
import { getRequiredError } from '../../utils/validators'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref(null)
const loading = ref(false)
const initialLocation = ref(null)

const form = reactive({
  shopName: '', contactPerson: '',
  province: '', city: '', district: '',
  detailAddress: '', address: '',
  longitude: null, latitude: null
})

const errors = reactive({ location: '' })

const rules = {
  shopName: [{ validator: (_, v, cb) => { const e = getRequiredError(v, '店铺名称') || (v.length > 30 ? '不能超过30位' : ''); e ? cb(e) : cb() }, trigger: 'blur' }],
  contactPerson: [{ validator: (_, v, cb) => { const e = getRequiredError(v, '联系人') || (v.length > 30 ? '不能超过30位' : ''); e ? cb(e) : cb() }, trigger: 'blur' }]
}

const handleLocationSelected = (loc) => {
  form.province = loc.province; form.city = loc.city
  form.district = loc.district; form.detailAddress = loc.detailAddress
  form.longitude = loc.longitude; form.latitude = loc.latitude
  errors.location = ''
}

const loadShopInfo = async () => {
  if (!authStore.user?.shopId) { ElMessage.error('未找到店铺信息'); router.push('/dashboard'); return }
  try {
    const result = await getShopDetail(authStore.user.shopId)
    if (result.code === 200) {
      const s = result.data
      Object.assign(form, { shopName: s.shopName || '', contactPerson: s.contactPerson || '', province: s.province || '', city: s.city || '', district: s.district || '', detailAddress: s.detailAddress || '', address: s.address || '', longitude: s.longitude, latitude: s.latitude })
      if (s.longitude && s.latitude) initialLocation.value = { longitude: s.longitude, latitude: s.latitude, address: `${s.province}${s.city}${s.district}${s.detailAddress}` }
    }
  } catch (e) { ElMessage.error('加载失败') }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  if (!form.longitude || !form.latitude) { errors.location = '请在地图上选择店铺位置'; return }
  loading.value = true
  try {
    const result = await updateShop(authStore.user.shopId, { ...form })
    if (result.code === 200) ElMessage.success('商铺信息更新成功')
    else ElMessage.error(result.message || '更新失败')
  } catch (e) {
    ElMessage.error(e.message || '更新失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (!authStore.isOwner) { ElMessage.error('只有店主可以更新商铺信息'); router.push('/dashboard'); return }
  loadShopInfo()
})
</script>

<style scoped>
.page-container { padding: 2rem; max-width: 680px; margin: 0 auto; }
.page-title { font-size: 1.25rem; font-weight: 600; color: #0f172a; margin-bottom: 0.25rem; }
.page-sub { font-size: 0.875rem; color: #94a3b8; margin-bottom: 1.5rem; }
.form-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
@media (max-width: 640px) {
  .page-container { padding: 0.75rem; }
  .page-title { font-size: 1.1rem; }
}
</style>
