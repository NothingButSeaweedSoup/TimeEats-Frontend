<template>
  <div class="p-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-800">商品列表</h1>
      <p class="text-sm text-slate-600 mt-2">查看和管理所有商品</p>
    </div>

    <!-- 搜索栏 -->
    <div class="mb-6 bg-white rounded-lg shadow-sm border border-slate-200 p-4">
      <div class="flex gap-3">
        <div class="flex-1 relative">
          <input
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
            type="text"
            placeholder="搜索商品名称..."
            class="w-full px-4 py-2.5 pl-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <svg class="w-5 h-5 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <button
          @click="handleSearch"
          class="px-6 py-2.5 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors font-medium"
        >
          搜索
        </button>
        <button
          v-if="searchKeyword"
          @click="clearSearch"
          class="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
        >
          清除
        </button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="text-center py-12 bg-white rounded-lg border border-slate-200">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
      <p class="mt-2 text-slate-600">加载中...</p>
    </div>

    <!-- 空状态 -->
    <div v-else-if="products.length === 0" class="text-center py-12 bg-white rounded-lg border border-slate-200">
      <svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <p class="text-slate-500">{{ searchKeyword ? '未找到相关商品' : '暂无商品' }}</p>
    </div>

    <!-- 商品表格 -->
    <div v-else class="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
              商品ID
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
              商品名称
            </th>
            <th class="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">
              操作
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-slate-200">
          <tr v-for="product in products" :key="product.id" class="hover:bg-slate-50 transition-colors">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
              {{ product.id }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-slate-900">{{ product.name }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
              <div class="flex justify-center gap-2">
                <button
                  @click="viewProduct(product)"
                  class="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  查看详情
                </button>
                <button
                  @click="editProduct(product)"
                  class="px-3 py-1.5 bg-cyan-50 text-cyan-700 rounded-lg hover:bg-cyan-100 transition-colors"
                >
                  修改
                </button>
                <button
                  v-if="authStore.isOwner"
                  @click="confirmDelete(product)"
                  class="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 删除确认对话框 -->
    <div
      v-if="showDeleteDialog"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="showDeleteDialog = false"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div class="flex items-start mb-4">
          <div class="flex-shrink-0">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div class="ml-3 flex-1">
            <h3 class="text-lg font-medium text-slate-900">确认删除</h3>
            <p class="mt-2 text-sm text-slate-600">
              确定要删除商品"<span class="font-semibold">{{ productToDelete?.name }}</span>"吗？此操作不可恢复。
            </p>
          </div>
        </div>
        <div class="flex justify-end gap-3">
          <button
            @click="showDeleteDialog = false"
            class="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
          >
            取消
          </button>
          <button
            @click="handleDelete"
            :disabled="deleting"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ deleting ? '删除中...' : '确认删除' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 编辑商品对话框 -->
    <div
      v-if="showEditDialog"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="closeEditDialog"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
          <h2 class="text-xl font-bold text-slate-800">修改商品</h2>
          <button @click="closeEditDialog" class="text-slate-400 hover:text-slate-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="p-6">
          <!-- 商品名称 -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-slate-700 mb-2">商品名称</label>
            <input
              v-model="editForm.name"
              type="text"
              placeholder="请输入商品名称"
              class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <!-- 规格列表 -->
          <div class="mb-6">
            <div class="flex justify-between items-center mb-3">
              <label class="block text-sm font-medium text-slate-700">商品规格</label>
              <button
                @click="addNewSpec"
                class="text-sm text-cyan-600 hover:text-cyan-700 font-medium"
              >
                + 添加规格
              </button>
            </div>

            <div v-if="editForm.specs.length === 0" class="text-center py-8 bg-slate-50 rounded-lg">
              <p class="text-slate-500 text-sm">暂无规格，点击"添加规格"按钮添加</p>
            </div>

            <div v-else class="space-y-4">
              <div
                v-for="(spec, index) in editForm.specs"
                :key="spec.id || `new-${index}`"
                class="border border-slate-200 rounded-lg p-4 bg-slate-50"
              >
                <div class="flex justify-between items-start mb-3">
                  <span class="text-sm font-medium text-slate-700">
                    规格 {{ index + 1 }}
                    <span v-if="spec.id" class="text-xs text-slate-500">(ID: {{ spec.id }})</span>
                    <span v-else class="text-xs text-green-600">(新增)</span>
                  </span>
                  <button
                    @click="removeSpec(index)"
                    class="text-red-500 hover:text-red-700"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div class="grid grid-cols-3 gap-3">
                  <div>
                    <label class="block text-xs text-slate-600 mb-1">规格名称</label>
                    <input
                      v-model="spec.specName"
                      type="text"
                      placeholder="如: 大份"
                      class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-xs text-slate-600 mb-1">价格</label>
                    <input
                      v-model="spec.price"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                    />
                  </div>
                  <div>
                    <label class="block text-xs text-slate-600 mb-1">单位</label>
                    <input
                      v-model="spec.unit"
                      type="text"
                      placeholder="如: 份"
                      class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex space-x-3">
            <button
              @click="closeEditDialog"
              class="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            >
              取消
            </button>
            <button
              @click="handleUpdate"
              :disabled="updating"
              class="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-lg hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ updating ? '保存中...' : '保存修改' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 查看详情对话框 -->
    <div
      v-if="showDetailDialog"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="closeDetailDialog"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center">
          <h2 class="text-lg font-bold text-slate-800">商品详情</h2>
          <button @click="closeDetailDialog" class="text-slate-400 hover:text-slate-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="p-6">
          <!-- 商品基本信息 -->
          <div class="mb-4">
            <h3 class="text-sm font-semibold text-slate-800 mb-2">基本信息</h3>
            <div class="bg-slate-50 rounded-lg p-3">
              <div class="grid grid-cols-2 gap-3">
                <div class="flex items-center">
                  <span class="text-xs text-slate-600">商品ID:</span>
                  <span class="ml-2 text-sm font-medium text-slate-900">{{ detailData.id }}</span>
                </div>
                <div class="flex items-center">
                  <span class="text-xs text-slate-600">商品名称:</span>
                  <span class="ml-2 text-sm font-medium text-slate-900">{{ detailData.name }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 规格列表 -->
          <div>
            <h3 class="text-sm font-semibold text-slate-800 mb-2">商品规格</h3>
            <div v-if="loadingSpecs" class="text-center py-6">
              <div class="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600"></div>
              <p class="mt-2 text-xs text-slate-600">加载中...</p>
            </div>
            <div v-else-if="detailData.specs.length === 0" class="text-center py-6 bg-slate-50 rounded-lg">
              <p class="text-slate-500 text-xs">暂无规格</p>
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="spec in detailData.specs"
                :key="spec.id"
                class="border border-slate-200 rounded-lg p-3 bg-slate-50"
              >
                <div class="flex justify-between items-center mb-2 px-4">
                  <div>
                    <h4 class="text-sm font-semibold text-slate-800">{{ spec.name }}</h4>
                  </div>
                  <div class="text-right">
                    <p class="text-lg font-bold text-cyan-600">¥{{ spec.price }}</p>
                    <p class="text-xs text-slate-500">/ {{ spec.unit }}</p>
                  </div>
                </div>

                <!-- 价格历史 -->
                <div class="mt-2 pt-2 border-t border-slate-200">
                  <div class="flex justify-between items-center px-4">
                    <h5 class="text-xs font-medium text-slate-700">价格历史</h5>
                    <button
                      @click="togglePriceHistory(spec.id)"
                      class="text-xs text-cyan-600 hover:text-cyan-700 font-medium"
                    >
                      {{ expandedSpecs.includes(spec.id) ? '收起' : '展开' }}
                    </button>
                  </div>

                  <div v-if="expandedSpecs.includes(spec.id)" class="mt-2">
                    <div v-if="loadingHistory[spec.id]" class="text-center py-3">
                      <div class="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-600"></div>
                    </div>
                    <div v-else-if="!priceHistories[spec.id] || priceHistories[spec.id].length === 0" class="text-center py-3">
                      <p class="text-xs text-slate-500">暂无价格变动记录</p>
                    </div>
                    <div v-else>
                      <div class="space-y-1.5 max-h-48 overflow-y-auto">
                        <div
                          v-for="history in paginatedHistory(spec.id)"
                          :key="history.id"
                          class="bg-white rounded p-2 text-xs border border-slate-100"
                        >
                          <div class="flex justify-between items-center">
                            <span class="text-slate-600">{{ formatDateTime(history.adjustDate || history.adjustTime) }}</span>
                            <span class="font-semibold" :class="history.newPrice > history.oldPrice ? 'text-red-600' : 'text-green-600'">
                              ¥{{ history.oldPrice }} → ¥{{ history.newPrice }}
                            </span>
                          </div>
                          <p v-if="history.adjustReason" class="text-slate-500 mt-1">{{ history.adjustReason }}</p>
                        </div>
                      </div>

                      <!-- 分页 -->
                      <div v-if="priceHistories[spec.id].length > 10" class="mt-2 flex justify-center items-center gap-2">
                        <button
                          @click="prevPage(spec.id)"
                          :disabled="currentPages[spec.id] === 1"
                          class="px-2 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          上一页
                        </button>
                        <span class="text-xs text-slate-600">
                          {{ currentPages[spec.id] || 1 }} / {{ Math.ceil(priceHistories[spec.id].length / 10) }}
                        </span>
                        <button
                          @click="nextPage(spec.id)"
                          :disabled="currentPages[spec.id] >= Math.ceil(priceHistories[spec.id].length / 10)"
                          class="px-2 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          下一页
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 关闭按钮 -->
          <div class="flex justify-end mt-4">
            <button
              @click="closeDetailDialog"
              class="px-5 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium text-sm"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>

    <Toast ref="toast" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { 
  getProductList, 
  searchProducts, 
  deleteProduct, 
  updateProduct,
  getProductSpecs,
  createProductSpec,
  updateProductSpec,
  deleteProductSpec,
  getPriceHistory
} from '../../api/product'
import Toast from '../../components/common/Toast.vue'

const authStore = useAuthStore()
const toast = ref(null)

const loading = ref(false)
const deleting = ref(false)
const updating = ref(false)
const loadingSpecs = ref(false)
const products = ref([])
const searchKeyword = ref('')
const showDeleteDialog = ref(false)
const showEditDialog = ref(false)
const showDetailDialog = ref(false)
const productToDelete = ref(null)
const editForm = ref({
  id: null,
  name: '',
  specs: []
})
const originalSpecs = ref([])
const detailData = ref({
  id: null,
  name: '',
  specs: []
})
const priceHistories = ref({}) // 存储各规格的价格历史
const loadingHistory = ref({}) // 存储各规格的加载状态
const expandedSpecs = ref([]) // 展开的规格ID列表
const currentPages = ref({}) // 各规格的当前页码 // 保存原始规格列表用于对比

// 加载商品列表
const loadProducts = async () => {
  loading.value = true
  try {
    const result = await getProductList(authStore.user.shopId)
    if (result.code === 200) {
      products.value = result.data || []
    } else {
      toast.value?.show(result.message || '加载商品列表失败', 'error')
    }
  } catch (error) {
    console.error('加载商品列表失败:', error)
    toast.value?.show('加载商品列表失败', 'error')
  } finally {
    loading.value = false
  }
}

// 搜索商品
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    await loadProducts()
    return
  }

  loading.value = true
  try {
    const result = await searchProducts(authStore.user.shopId, searchKeyword.value)
    if (result.code === 200) {
      products.value = result.data || []
    } else {
      toast.value?.show(result.message || '搜索失败', 'error')
    }
  } catch (error) {
    console.error('搜索失败:', error)
    toast.value?.show('搜索失败', 'error')
  } finally {
    loading.value = false
  }
}

// 清除搜索
const clearSearch = () => {
  searchKeyword.value = ''
  loadProducts()
}

// 查看商品详情
const viewProduct = async (product) => {
  try {
    loadingSpecs.value = true
    detailData.value = {
      id: product.id,
      name: product.name,
      specs: []
    }
    showDetailDialog.value = true

    // 加载商品规格
    const specsResult = await getProductSpecs(product.id)
    if (specsResult.code === 200) {
      detailData.value.specs = specsResult.data || []
    } else {
      toast.value?.show('加载商品规格失败', 'error')
    }
  } catch (error) {
    console.error('加载商品详情失败:', error)
    toast.value?.show('加载商品详情失败', 'error')
  } finally {
    loadingSpecs.value = false
  }
}

// 关闭详情对话框
const closeDetailDialog = () => {
  showDetailDialog.value = false
  detailData.value = {
    id: null,
    name: '',
    specs: []
  }
  priceHistories.value = {}
  loadingHistory.value = {}
  expandedSpecs.value = []
  currentPages.value = {}
}

// 切换价格历史展开/收起
const togglePriceHistory = async (specId) => {
  const index = expandedSpecs.value.indexOf(specId)
  if (index > -1) {
    // 收起
    expandedSpecs.value.splice(index, 1)
  } else {
    // 展开并加载价格历史
    expandedSpecs.value.push(specId)
    if (!priceHistories.value[specId]) {
      await loadPriceHistory(specId)
    }
  }
}

// 加载价格历史
const loadPriceHistory = async (specId) => {
  loadingHistory.value[specId] = true
  try {
    const result = await getPriceHistory(detailData.value.id, specId)
    console.log('价格历史API返回:', result)
    if (result.code === 200) {
      priceHistories.value[specId] = result.data || []
      console.log('价格历史数据:', result.data)
      currentPages.value[specId] = 1
    } else {
      toast.value?.show('加载价格历史失败', 'error')
    }
  } catch (error) {
    console.error('加载价格历史失败:', error)
    toast.value?.show('加载价格历史失败', 'error')
  } finally {
    loadingHistory.value[specId] = false
  }
}

// 获取分页后的价格历史
const paginatedHistory = (specId) => {
  const history = priceHistories.value[specId] || []
  const page = currentPages.value[specId] || 1
  const pageSize = 10
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return history.slice(start, end)
}

// 上一页
const prevPage = (specId) => {
  if (currentPages.value[specId] > 1) {
    currentPages.value[specId]--
  }
}

// 下一页
const nextPage = (specId) => {
  const totalPages = Math.ceil((priceHistories.value[specId] || []).length / 10)
  if (currentPages.value[specId] < totalPages) {
    currentPages.value[specId]++
  }
}

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return '未知时间'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '未知时间'
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 修改商品
const editProduct = async (product) => {
  try {
    // 加载商品规格
    const specsResult = await getProductSpecs(product.id)
    if (specsResult.code === 200) {
      // 将API返回的name字段映射为specName
      const specs = (specsResult.data || []).map(spec => ({
        id: spec.id,
        specName: spec.name,  // API返回的是name,映射为specName
        price: spec.price,
        unit: spec.unit,
        productId: spec.productId
      }))
      
      editForm.value = {
        id: product.id,
        name: product.name,
        specs: specs
      }
      originalSpecs.value = JSON.parse(JSON.stringify(specs))
      showEditDialog.value = true
    } else {
      toast.value?.show('加载商品规格失败', 'error')
    }
  } catch (error) {
    console.error('加载商品规格失败:', error)
    toast.value?.show('加载商品规格失败', 'error')
  }
}

// 添加新规格
const addNewSpec = () => {
  editForm.value.specs.push({
    specName: '',
    price: '',
    unit: '',
    productId: editForm.value.id
  })
}

// 删除规格
const removeSpec = (index) => {
  editForm.value.specs.splice(index, 1)
}

// 关闭编辑对话框
const closeEditDialog = () => {
  showEditDialog.value = false
  editForm.value = {
    id: null,
    name: '',
    specs: []
  }
  originalSpecs.value = []
}

// 保存修改
const handleUpdate = async () => {
  // 验证商品名称
  if (!editForm.value.name.trim()) {
    toast.value?.show('请输入商品名称', 'error')
    return
  }

  // 验证规格
  for (let i = 0; i < editForm.value.specs.length; i++) {
    const spec = editForm.value.specs[i]
    if (!spec.specName.trim()) {
      toast.value?.show(`规格 ${i + 1} 的名称不能为空`, 'error')
      return
    }
    if (!spec.price || parseFloat(spec.price) <= 0) {
      toast.value?.show(`规格 ${i + 1} 的价格必须大于0`, 'error')
      return
    }
    if (!spec.unit.trim()) {
      toast.value?.show(`规格 ${i + 1} 的单位不能为空`, 'error')
      return
    }
  }

  updating.value = true
  try {
    // 1. 更新商品名称
    const productResult = await updateProduct(authStore.user.shopId, editForm.value.id, {
      name: editForm.value.name
    })

    if (productResult.code !== 200) {
      toast.value?.show(productResult.message || '更新商品失败', 'error')
      updating.value = false
      return
    }

    // 2. 处理规格变更
    const originalSpecIds = originalSpecs.value.map(s => s.id)
    const currentSpecIds = editForm.value.specs.filter(s => s.id).map(s => s.id)
    
    // 找出需要删除的规格
    const specsToDelete = originalSpecIds.filter(id => !currentSpecIds.includes(id))
    
    // 删除规格
    for (const specId of specsToDelete) {
      await deleteProductSpec(editForm.value.id, specId)
    }

    // 更新或创建规格
    for (const spec of editForm.value.specs) {
      if (spec.id) {
        // 更新现有规格
        await updateProductSpec(editForm.value.id, spec.id, {
          productId: editForm.value.id,
          specName: spec.specName,
          price: parseFloat(spec.price),
          unit: spec.unit
        })
      } else {
        // 创建新规格
        await createProductSpec(editForm.value.id, {
          productId: editForm.value.id,
          specName: spec.specName,
          price: parseFloat(spec.price),
          unit: spec.unit
        })
      }
    }

    toast.value?.show('商品更新成功', 'success')
    closeEditDialog()
    await loadProducts()
  } catch (error) {
    console.error('更新商品失败:', error)
    toast.value?.show('更新商品失败', 'error')
  } finally {
    updating.value = false
  }
}

// 确认删除
const confirmDelete = (product) => {
  productToDelete.value = product
  showDeleteDialog.value = true
}

// 删除商品
const handleDelete = async () => {
  if (!productToDelete.value) return

  deleting.value = true
  try {
    const result = await deleteProduct(authStore.user.shopId, productToDelete.value.id)
    if (result.code === 200) {
      toast.value?.show('商品删除成功', 'success')
      showDeleteDialog.value = false
      productToDelete.value = null
      await loadProducts()
    } else {
      toast.value?.show(result.message || '删除失败', 'error')
    }
  } catch (error) {
    console.error('删除商品失败:', error)
    toast.value?.show('删除商品失败', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  loadProducts()
})
</script>
