<template>
  <div class="page-container">
    <div class="page-header">
      <span>商品列表</span>
    </div>

    <!-- 搜索栏 -->
    <el-card class="mb-4" shadow="never">
      <div class="flex items-center gap-3">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索商品名称..."
          clearable
          @keyup.enter="handleSearch"
          @clear="clearSearch"
          style="max-width: 320px"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div>
    </el-card>

    <!-- 商品表格 -->
    <el-card shadow="never">
      <el-table
        :data="products"
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
      >
        <el-table-column prop="id" label="商品ID" width="100" />
        <el-table-column prop="name" label="商品名称" />
        <el-table-column label="操作" width="220">
          <template #default="{ row }">
            <el-button size="small" @click="viewProduct(row)">查看详情</el-button>
            <el-button size="small" type="primary" @click="editProduct(row)">修改</el-button>
            <el-button v-if="authStore.isOwner" size="small" type="danger" @click="confirmDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="商品详情" width="640px" :close-on-click-modal="false" @close="closeDetailDialog">
      <el-descriptions :column="2" border size="small" class="mb-4">
        <el-descriptions-item label="商品ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ detailData.name }}</el-descriptions-item>
      </el-descriptions>

      <div class="text-sm font-semibold text-slate-700 mb-2">商品规格</div>
      <div v-if="loadingSpecs" class="text-center py-6"><el-icon class="is-loading"><Loading /></el-icon></div>
      <div v-else-if="detailData.specs.length === 0" class="text-center py-6 text-slate-400">暂无规格</div>
      <div v-else class="space-y-3">
        <el-card v-for="spec in detailData.specs" :key="spec.id" shadow="never" class="spec-card">
          <div class="flex justify-between items-center">
            <div>
              <span class="font-medium text-slate-800">{{ spec.name }}</span>
            </div>
            <div class="text-right">
              <span class="text-lg font-bold text-cyan-600">¥{{ spec.price }}</span>
              <span class="text-xs text-slate-500 ml-1">/ {{ spec.unit }}</span>
            </div>
          </div>
          <div class="mt-2 pt-2 border-t border-slate-100">
            <div class="flex justify-between items-center">
              <span class="text-xs text-slate-500">价格历史</span>
              <el-button link size="small" @click="togglePriceHistory(spec.id)">
                {{ expandedSpecs.includes(spec.id) ? '收起' : '展开' }}
              </el-button>
            </div>
            <div v-if="expandedSpecs.includes(spec.id)" class="mt-2">
              <div v-if="loadingHistory[spec.id]" class="text-center py-2"><el-icon class="is-loading"><Loading /></el-icon></div>
              <div v-else-if="!priceHistories[spec.id]?.length" class="text-center py-2 text-xs text-slate-400">暂无价格变动记录</div>
              <div v-else class="space-y-1 max-h-40 overflow-y-auto">
                <div v-for="h in paginatedHistory(spec.id)" :key="h.id" class="flex justify-between text-xs bg-slate-50 rounded px-2 py-1">
                  <span class="text-slate-500">{{ formatDateTime(h.adjustDate || h.adjustTime) }}</span>
                  <span :class="h.newPrice > h.oldPrice ? 'text-red-500' : 'text-green-600'" class="font-medium">
                    ¥{{ h.oldPrice }} → ¥{{ h.newPrice }}
                  </span>
                </div>
              </div>
              <div v-if="(priceHistories[spec.id]?.length || 0) > 10" class="flex justify-center items-center gap-2 mt-2">
                <el-button size="small" :disabled="(currentPages[spec.id] || 1) === 1" @click="prevPage(spec.id)">上一页</el-button>
                <span class="text-xs text-slate-500">{{ currentPages[spec.id] || 1 }} / {{ Math.ceil(priceHistories[spec.id].length / 10) }}</span>
                <el-button size="small" :disabled="(currentPages[spec.id] || 1) >= Math.ceil(priceHistories[spec.id].length / 10)" @click="nextPage(spec.id)">下一页</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      <template #footer>
        <el-button @click="closeDetailDialog">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 修改商品对话框 -->
    <el-dialog v-model="showEditDialog" title="修改商品" width="640px" :close-on-click-modal="false" @close="closeEditDialog">
      <el-form :model="editForm" label-width="80px" label-position="left">
        <el-form-item label="商品名称">
          <el-input v-model="editForm.name" placeholder="请输入商品名称" />
        </el-form-item>
      </el-form>

      <div class="flex justify-between items-center mb-2 mt-4">
        <span class="text-sm font-semibold text-slate-700">商品规格</span>
        <el-button link type="primary" @click="addNewSpec">+ 添加规格</el-button>
      </div>

      <div v-if="editForm.specs.length === 0" class="text-center py-6 bg-slate-50 rounded text-slate-400 text-sm">
        暂无规格，点击"添加规格"按钮添加
      </div>
      <div v-else class="space-y-3">
        <el-card v-for="(spec, index) in editForm.specs" :key="spec.id || `new-${index}`" shadow="never" class="spec-card">
          <div class="flex justify-between items-center mb-2">
            <span class="text-sm text-slate-600">
              规格 {{ index + 1 }}
              <el-tag v-if="!spec.id" size="small" type="success" class="ml-1">新增</el-tag>
            </span>
            <el-button link type="danger" @click="removeSpec(index)"><el-icon><Delete /></el-icon></el-button>
          </div>
          <el-row :gutter="12">
            <el-col :xs="24" :sm="8">
              <el-form-item label="名称" label-width="40px">
                <el-input v-model="spec.specName" placeholder="如: 大份" size="small" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item label="价格" label-width="40px">
                <el-input v-model="spec.price" type="number" placeholder="0.00" size="small" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item label="单位" label-width="40px">
                <el-input v-model="spec.unit" placeholder="如: 份" size="small" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>
      </div>

      <template #footer>
        <el-button @click="closeEditDialog">取消</el-button>
        <el-button type="primary" :loading="updating" @click="handleUpdate">保存修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Delete, Loading } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import {
  getProductList, searchProducts, deleteProduct, updateProduct,
  getProductSpecs, createProductSpec, updateProductSpec, deleteProductSpec, getPriceHistory
} from '../../api/product'

const authStore = useAuthStore()
const loading = ref(false)
const updating = ref(false)
const loadingSpecs = ref(false)
const products = ref([])
const searchKeyword = ref('')
const showDetailDialog = ref(false)
const showEditDialog = ref(false)
const editForm = ref({ id: null, name: '', specs: [] })
const originalSpecs = ref([])
const detailData = ref({ id: null, name: '', specs: [] })
const priceHistories = ref({})
const loadingHistory = ref({})
const expandedSpecs = ref([])
const currentPages = ref({})

const loadProducts = async () => {
  loading.value = true
  try {
    const result = await getProductList(authStore.user.shopId)
    if (result.code === 200) products.value = result.data || []
    else ElMessage.error(result.message || '加载失败')
  } catch { ElMessage.error('加载失败') }
  finally { loading.value = false }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) { await loadProducts(); return }
  loading.value = true
  try {
    const result = await searchProducts(authStore.user.shopId, searchKeyword.value)
    if (result.code === 200) products.value = result.data || []
    else ElMessage.error(result.message || '搜索失败')
  } catch { ElMessage.error('搜索失败') }
  finally { loading.value = false }
}

const clearSearch = () => { searchKeyword.value = ''; loadProducts() }

const viewProduct = async (product) => {
  loadingSpecs.value = true
  detailData.value = { id: product.id, name: product.name, specs: [] }
  showDetailDialog.value = true
  try {
    const result = await getProductSpecs(product.id)
    if (result.code === 200) detailData.value.specs = result.data || []
    else ElMessage.error('加载规格失败')
  } catch { ElMessage.error('加载规格失败') }
  finally { loadingSpecs.value = false }
}

const closeDetailDialog = () => {
  showDetailDialog.value = false
  detailData.value = { id: null, name: '', specs: [] }
  priceHistories.value = {}; loadingHistory.value = {}
  expandedSpecs.value = []; currentPages.value = {}
}

const togglePriceHistory = async (specId) => {
  const idx = expandedSpecs.value.indexOf(specId)
  if (idx > -1) { expandedSpecs.value.splice(idx, 1); return }
  expandedSpecs.value.push(specId)
  if (!priceHistories.value[specId]) {
    loadingHistory.value[specId] = true
    try {
      const result = await getPriceHistory(detailData.value.id, specId)
      if (result.code === 200) { priceHistories.value[specId] = result.data || []; currentPages.value[specId] = 1 }
    } catch {} finally { loadingHistory.value[specId] = false }
  }
}

const paginatedHistory = (specId) => {
  const h = priceHistories.value[specId] || []
  const page = currentPages.value[specId] || 1
  return h.slice((page - 1) * 10, page * 10)
}
const prevPage = (specId) => { if (currentPages.value[specId] > 1) currentPages.value[specId]-- }
const nextPage = (specId) => {
  const total = Math.ceil((priceHistories.value[specId] || []).length / 10)
  if ((currentPages.value[specId] || 1) < total) currentPages.value[specId] = (currentPages.value[specId] || 1) + 1
}
const formatDateTime = (d) => {
  if (!d) return '未知时间'
  const date = new Date(d)
  return isNaN(date.getTime()) ? '未知时间' : date.toLocaleDateString('zh-CN')
}

const editProduct = async (product) => {
  try {
    const result = await getProductSpecs(product.id)
    if (result.code === 200) {
      const specs = (result.data || []).map(s => ({ id: s.id, specName: s.name, price: s.price, unit: s.unit, productId: s.productId }))
      editForm.value = { id: product.id, name: product.name, specs }
      originalSpecs.value = JSON.parse(JSON.stringify(specs))
      showEditDialog.value = true
    } else ElMessage.error('加载规格失败')
  } catch { ElMessage.error('加载规格失败') }
}

const addNewSpec = () => editForm.value.specs.push({ specName: '', price: '', unit: '', productId: editForm.value.id })
const removeSpec = (index) => editForm.value.specs.splice(index, 1)
const closeEditDialog = () => { showEditDialog.value = false; editForm.value = { id: null, name: '', specs: [] }; originalSpecs.value = [] }

const handleUpdate = async () => {
  if (!editForm.value.name.trim()) { ElMessage.warning('请输入商品名称'); return }
  for (let i = 0; i < editForm.value.specs.length; i++) {
    const s = editForm.value.specs[i]
    if (!s.specName.trim()) { ElMessage.warning(`规格 ${i + 1} 名称不能为空`); return }
    if (!s.price || parseFloat(s.price) <= 0) { ElMessage.warning(`规格 ${i + 1} 价格必须大于0`); return }
    if (!s.unit.trim()) { ElMessage.warning(`规格 ${i + 1} 单位不能为空`); return }
  }
  updating.value = true
  try {
    const r = await updateProduct(authStore.user.shopId, editForm.value.id, { name: editForm.value.name })
    if (r.code !== 200) { ElMessage.error(r.message || '更新失败'); return }
    const origIds = originalSpecs.value.map(s => s.id)
    const currIds = editForm.value.specs.filter(s => s.id).map(s => s.id)
    for (const id of origIds.filter(id => !currIds.includes(id))) await deleteProductSpec(editForm.value.id, id)
    for (const spec of editForm.value.specs) {
      const payload = { productId: editForm.value.id, specName: spec.specName, price: parseFloat(spec.price), unit: spec.unit }
      if (spec.id) await updateProductSpec(editForm.value.id, spec.id, payload)
      else await createProductSpec(editForm.value.id, payload)
    }
    ElMessage.success('更新成功')
    closeEditDialog()
    await loadProducts()
  } catch { ElMessage.error('更新失败') }
  finally { updating.value = false }
}

const confirmDelete = async (product) => {
  try {
    await ElMessageBox.confirm(`确定要删除商品"${product.name}"吗？此操作不可恢复。`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const result = await deleteProduct(authStore.user.shopId, product.id)
    if (result.code === 200) { ElMessage.success('删除成功'); await loadProducts() }
    else ElMessage.error(result.message || '删除失败')
  } catch (e) { if (e !== 'cancel') ElMessage.error('删除失败') }
}

onMounted(loadProducts)
</script>

<style scoped>
.spec-card { border: 1px solid #e2e8f0; border-radius: 8px; }
@media (max-width: 640px) {
  .spec-card :deep(.el-form-item) { margin-bottom: 8px; }
}
</style>
