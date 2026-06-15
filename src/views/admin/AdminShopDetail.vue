<template>
  <div class="page-container">
    <div class="flex items-center gap-3 mb-4">
      <el-button size="small" @click="router.push('/admin/shops')">返回</el-button>
      <h1 class="page-title" style="margin:0">店铺数据 #{{ shopId }}</h1>
    </div>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="日销售" name="sales">
        <el-table :data="dailySales" stripe v-loading="loadingSales">
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="salesDate" label="日期" width="120">
            <template #default="{ row }">{{ row.salesDate?.substring(0, 10) }}</template>
          </el-table-column>
          <el-table-column prop="cash" label="现金" width="100" />
          <el-table-column prop="onlinePayment" label="线上支付" width="100" />
          <el-table-column prop="totalIncome" label="总收入" width="100" />
          <el-table-column prop="totalExpenditure" label="总支出" width="100" />
          <el-table-column prop="balance" label="余额" width="100" />
          <el-table-column prop="remark" label="备注" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="采购" name="purchases">
        <el-table :data="purchases" stripe v-loading="loadingPurchases">
          <el-table-column prop="id" label="ID" width="60" />
          <el-table-column prop="goodId" label="商品ID" width="80" />
          <el-table-column prop="num" label="数量" width="80" />
          <el-table-column prop="perPrice" label="单价" width="80" />
          <el-table-column prop="totalPrice" label="总价" width="100" />
          <el-table-column prop="purchaseDate" label="日期" width="120">
            <template #default="{ row }">{{ row.purchaseDate?.substring(0, 10) }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getShopDailySales, getShopPurchases } from '../../api/admin'

const route = useRoute()
const router = useRouter()
const shopId = route.params.shopId
const activeTab = ref('sales')
const dailySales = ref([])
const purchases = ref([])
const loadingSales = ref(true)
const loadingPurchases = ref(true)

onMounted(async () => {
  try {
    const [salesRes, purchasesRes] = await Promise.all([
      getShopDailySales(shopId),
      getShopPurchases(shopId)
    ])
    if (salesRes.code === 200) dailySales.value = salesRes.data
    if (purchasesRes.code === 200) purchases.value = purchasesRes.data
  } catch (e) { console.error(e) }
  finally { loadingSales.value = false; loadingPurchases.value = false }
})
</script>

<style scoped>
.page-container { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
</style>
