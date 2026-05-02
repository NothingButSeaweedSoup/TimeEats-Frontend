<template>
  <div class="page-container" style="max-width: 1400px">
    <div class="page-header">进货情况</div>

    <!-- 筛选栏 -->
    <el-card class="mb-4" shadow="never">
      <div class="filter-bar">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 240px; flex-shrink: 0"
          @change="handleFilter"
          @clear="handleClearFilter"
          clearable
        />
        <el-select
          v-model="filterGoodId"
          placeholder="按货物筛选"
          clearable
          style="width: 150px; flex-shrink: 0"
          @change="handleFilter"
          @clear="handleClearFilter"
        >
          <el-option v-for="g in goods" :key="g.id" :label="g.name" :value="g.id" />
        </el-select>
        <el-button @click="handleClearFilter" style="flex-shrink: 0">重置</el-button>
        <div class="flex-1" />
        <span class="text-sm text-slate-500 whitespace-nowrap" style="flex-shrink: 0">
          共 <b class="text-slate-700">{{ purchases.length }}</b> 条，
          合计 <b class="text-cyan-600">¥{{ totalAmount }}</b>
        </span>
        <el-button type="primary" style="flex-shrink: 0" @click="openAddDialog">
          <el-icon class="mr-1"><Plus /></el-icon>新增进货
        </el-button>
        <el-button style="flex-shrink: 0" @click="openBatchDialog">
          <el-icon class="mr-1"><DocumentAdd /></el-icon>批量录入
        </el-button>
        <el-button type="warning" style="flex-shrink: 0" @click="openOcrDialog">
          <el-icon class="mr-1"><Camera /></el-icon>图片识别
        </el-button>
        <el-button style="flex-shrink: 0" @click="openTemplateDialog" :loading="templateLoading">
          <el-icon class="mr-1"><Download /></el-icon>下载模板
        </el-button>
        <el-button type="success" style="flex-shrink: 0" @click="openExcelImportDialog">
          <el-icon class="mr-1"><Upload /></el-icon>Excel导入
        </el-button>
      </div>
    </el-card>

    <!-- 进货记录表格 -->
    <el-card shadow="never">
      <el-table
        :data="purchases"
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
      >
        <el-table-column prop="purchaseDate" label="采购日期" width="120" sortable />
        <el-table-column label="货物名称">
          <template #default="{ row }">{{ getGoodName(row.goodId) }}</template>
        </el-table-column>
        <el-table-column prop="num" label="数量" width="90" />
        <el-table-column label="单价" width="100">
          <template #default="{ row }">¥{{ row.perPrice }}</template>
        </el-table-column>
        <el-table-column label="总价" width="110">
          <template #default="{ row }">
            <span class="font-semibold text-cyan-600">¥{{ row.totalPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" show-overflow-tooltip>
          <template #default="{ row }">{{ row.remark || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openEditDialog(row)">修改</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增进货对话框 -->
    <el-dialog v-model="showAddDialog" title="新增进货记录" width="500px" :close-on-click-modal="false">
      <el-form :model="addForm" label-width="80px" label-position="left">
        <el-form-item label="货物">
          <el-select v-model="addForm.goodId" placeholder="请选择货物" style="width: 100%" @change="onAddGoodChange">
            <el-option v-for="g in goods" :key="g.id" :label="g.name" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="addForm.num" :min="0.01" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单价 (¥)">
          <el-input-number v-model="addForm.perPrice" :min="0.01" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="采购日期">
          <el-date-picker v-model="addForm.purchaseDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="addForm.remark" placeholder="备注（可选，最多100字）" maxlength="100" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>

    <!-- 修改进货对话框 -->
    <el-dialog v-model="showEditDialog" title="修改进货记录" width="500px" :close-on-click-modal="false">
      <el-form :model="editForm" label-width="80px" label-position="left">
        <el-form-item label="货物">
          <el-select v-model="editForm.goodId" placeholder="请选择货物" style="width: 100%">
            <el-option v-for="g in goods" :key="g.id" :label="g.name" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="editForm.num" :min="0.01" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单价 (¥)">
          <el-input-number v-model="editForm.perPrice" :min="0.01" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="采购日期">
          <el-date-picker v-model="editForm.purchaseDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="editForm.remark" placeholder="备注（可选，最多100字）" maxlength="100" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleUpdate">保存</el-button>
      </template>
    </el-dialog>

    <!-- 批量录入对话框 -->
    <el-dialog v-model="showBatchDialog" title="批量录入进货记录" width="720px" :close-on-click-modal="false">
      <div class="flex justify-between items-center mb-2">
        <span class="text-sm text-slate-500">共 {{ batchRows.length }} 条记录</span>
        <el-button link type="primary" @click="addBatchRow">+ 添加一行</el-button>
      </div>
      <!-- 表头 -->
      <div class="flex items-center gap-2 px-2 py-1 mb-1">
        <span class="text-xs text-slate-500 font-medium text-center" style="width: 140px">货物</span>
        <span class="text-xs text-slate-500 font-medium text-center" style="width: 110px">数量</span>
        <span class="text-xs text-slate-500 font-medium text-center" style="width: 110px">单价 (¥)</span>
        <span class="text-xs text-slate-500 font-medium text-center" style="width: 140px">采购日期</span>
        <span class="text-xs text-slate-500 font-medium text-center" style="flex: 1">备注</span>
        <span style="width: 24px"></span>
      </div>
      <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
        <div v-for="(row, index) in batchRows" :key="index" class="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
          <el-select v-model="row.goodId" placeholder="请选择" style="width: 140px" size="small" @change="(val) => onBatchGoodChange(row, val)">
            <el-option v-for="g in goods" :key="g.id" :label="g.name" :value="g.id" />
          </el-select>
          <el-input-number v-model="row.num" :min="0.01" :precision="2" style="width: 110px" size="small" />
          <el-input-number v-model="row.perPrice" :min="0.01" :precision="2" style="width: 110px" size="small" />
          <el-date-picker v-model="row.purchaseDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 140px" size="small" />
          <el-input v-model="row.remark" placeholder="备注（可选）" style="flex: 1" size="small" maxlength="100" />
          <el-button link type="danger" @click="removeBatchRow(index)"><el-icon><Delete /></el-icon></el-button>
        </div>
      </div>
      <template #footer>
        <el-button @click="showBatchDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleBatchAdd">批量提交</el-button>
      </template>
    </el-dialog>
    <!-- 下载模板：选择月份 -->
    <el-dialog v-model="showTemplateDialog" title="选择模板月份" width="360px" :close-on-click-modal="false">
      <el-form label-width="80px" label-position="left">
        <el-form-item label="年月">
          <el-date-picker
            v-model="templateMonth"
            type="month"
            value-format="YYYY-MM"
            placeholder="默认当月"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showTemplateDialog = false">取消</el-button>
        <el-button type="primary" :loading="templateLoading" @click="handleDownloadTemplate">下载</el-button>
      </template>
    </el-dialog>

    <!-- Excel 导入对话框 -->
    <el-dialog v-model="showExcelDialog" title="Excel 导入进货记录" width="600px" :close-on-click-modal="false">
      <!-- Step 1: 上传文件 -->
      <div v-if="excelStep === 1">
        <el-alert type="info" :closable="false" class="mb-4">
          <template #default>
            请先下载模板，填写进货数据后再上传。日期超过今天的行将被跳过。
          </template>
        </el-alert>
        <el-upload
          ref="excelUploadRef"
          :auto-upload="false"
          :limit="1"
          accept=".xlsx"
          :on-change="onExcelFileChange"
          :on-remove="() => { excelFile = null }"
          drag
        >
          <el-icon style="font-size: 48px; color: #94a3b8"><Upload /></el-icon>
          <div class="mt-2 text-slate-500">点击或拖拽上传 .xlsx 文件</div>
        </el-upload>
      </div>

      <!-- Step 2: 解析结果预览 -->
      <div v-if="excelStep === 2">
        <div class="flex items-center gap-3 mb-4">
          <el-tag type="success">成功 {{ excelResult.successCount }} 条</el-tag>
          <el-tag type="info" v-if="excelResult.skipCount > 0">跳过 {{ excelResult.skipCount }} 条</el-tag>
        </div>
        <div v-if="excelResult.errors?.length" class="space-y-1 max-h-48 overflow-y-auto">
          <div v-for="(err, i) in excelResult.errors" :key="i" class="text-sm text-orange-500 bg-orange-50 rounded px-3 py-1">
            {{ err }}
          </div>
        </div>
        <div v-else class="text-sm text-slate-500">无跳过或错误记录。</div>
      </div>

      <template #footer>
        <template v-if="excelStep === 1">
          <el-button @click="showExcelDialog = false">取消</el-button>
          <el-button type="primary" :loading="excelLoading" :disabled="!excelFile" @click="handleExcelImport">
            上传并导入
          </el-button>
        </template>
        <template v-if="excelStep === 2">
          <el-button @click="showExcelDialog = false">关闭</el-button>
          <el-button type="primary" @click="() => { excelStep = 1; excelFile = null; loadPurchases() }">继续导入</el-button>
        </template>
      </template>
    </el-dialog>

    <!-- 图片识别对话框 -->
    <el-dialog v-model="showOcrDialog" title="图片识别导入进货记录" width="760px" :close-on-click-modal="false">

      <!-- Step 1: 上传图片 + 选日期 -->
      <div v-if="ocrStep === 1 && !ocrLoading">
        <el-form label-width="90px" label-position="left">
          <el-form-item label="采购日期">
            <el-date-picker
              v-model="ocrDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="选择采购日期"
              style="width: 200px"
            />
            <span class="text-xs text-slate-400 ml-2">识别结果将使用此日期</span>
          </el-form-item>
          <el-form-item label="上传图片">
            <el-upload
              ref="ocrUploadRef"
              :auto-upload="false"
              :limit="1"
              accept="image/*"
              :on-change="onOcrFileChange"
              :on-remove="onOcrFileRemove"
              list-type="picture-card"
              :file-list="ocrFileList"
            >
              <el-icon><Plus /></el-icon>
              <template #tip>
                <div class="text-xs text-slate-400 mt-1">支持 JPG / PNG，建议不超过 10MB</div>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
      </div>

      <!-- AI 识别中 -->
      <AiLoading
        v-if="ocrLoading"
        title="AI 正在识别图片"
        subtitle="通常需要 10~30 秒，请耐心等待"
      />

      <!-- Step 2: 识别结果预览 + 编辑 -->
      <div v-if="ocrStep === 2">
        <div class="flex items-center gap-2 mb-3">
          <el-tag type="success" size="small">识别完成</el-tag>
          <span class="text-sm text-slate-500">共识别到 {{ ocrRows.length }} 条记录，请核对后提交</span>
          <el-tag v-if="ocrUnmatchedCount > 0" type="warning" size="small">{{ ocrUnmatchedCount }} 条货物未匹配</el-tag>
        </div>

        <!-- 表头 -->
        <div class="flex items-center gap-2 px-2 py-1 mb-1 text-xs text-slate-500 font-medium">
          <span style="width: 140px; text-align: center">货物</span>
          <span style="width: 90px; text-align: center">数量</span>
          <span style="width: 100px; text-align: center">单价 (¥)</span>
          <span style="width: 140px; text-align: center">采购日期</span>
          <span style="flex: 1; text-align: center">备注</span>
          <span style="width: 24px"></span>
        </div>

        <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
          <div
            v-for="(row, index) in ocrRows"
            :key="index"
            class="flex items-center gap-2 rounded-lg p-2"
            :class="row.matched ? 'bg-slate-50' : 'bg-red-50 border border-red-200'"
          >
            <el-select v-model="row.goodId" placeholder="请选择货物" style="width: 140px" size="small">
              <el-option v-for="g in goods" :key="g.id" :label="g.name" :value="g.id" />
            </el-select>
            <el-input-number v-model="row.num" :min="0.01" :precision="2" style="width: 90px" size="small" />
            <el-input-number v-model="row.perPrice" :min="0.01" :precision="2" style="width: 100px" size="small" />
            <el-date-picker v-model="row.purchaseDate" type="date" value-format="YYYY-MM-DD" style="width: 140px" size="small" />
            <el-input v-model="row.remark" placeholder="备注（可选）" style="flex: 1" size="small" maxlength="100" />
            <el-button link type="danger" @click="ocrRows.splice(index, 1)"><el-icon><Delete /></el-icon></el-button>
          </div>
        </div>

        <div v-if="ocrUnmatchedCount > 0" class="mt-2 text-xs text-orange-500">
          红色行的货物未能自动匹配，请手动选择货物后再提交
        </div>
      </div>

      <template #footer>
        <!-- Step 1 footer -->
        <template v-if="ocrStep === 1 && !ocrLoading">
          <el-button @click="showOcrDialog = false">取消</el-button>
          <el-button type="primary" :loading="ocrLoading" :disabled="!ocrFile || !ocrDate" @click="handleOcrRecognize">
            开始识别
          </el-button>
        </template>
        <!-- Step 2 footer -->
        <template v-if="ocrStep === 2">
          <el-button @click="ocrStep = 1">重新识别</el-button>
          <el-button @click="showOcrDialog = false">取消</el-button>
          <el-button type="primary" :loading="submitting" :disabled="ocrUnmatchedCount > 0" @click="handleOcrSubmit">
            确认提交 ({{ ocrRows.length }} 条)
          </el-button>
        </template>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, DocumentAdd, Camera, Download, Upload } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { getGoods } from '../../api/goods'
import {
  getPurchases, getPurchasesByDate, getPurchasesByGood,
  createPurchase, createPurchaseBatch, updatePurchase, deletePurchase,
  downloadPurchaseTemplate, importPurchaseExcel
} from '../../api/purchase'
import request from '../../utils/request'
import AiLoading from '../../components/common/AiLoading.vue'

const authStore = useAuthStore()
const loading = ref(false)
const submitting = ref(false)
const purchases = ref([])
const goods = ref([])

// 筛选
const dateRange = ref(null)
const filterGoodId = ref(null)

// 对话框
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const showBatchDialog = ref(false)

const defaultForm = () => ({
  goodId: null, num: 1, perPrice: 10, purchaseDate: today(), remark: ''
})

const addForm = ref(defaultForm())
const editForm = ref({ id: null, ...defaultForm() })

// 批量行
const batchRows = ref([])

// 合计金额
const totalAmount = computed(() =>
  purchases.value.reduce((sum, p) => sum + (p.totalPrice || 0), 0).toFixed(2)
)

function today() {
  return new Date().toISOString().slice(0, 10)
}

const getGoodName = (goodId) => {
  const g = goods.value.find(g => g.id === goodId)
  return g ? g.name : '-'
}

const loadGoods = async () => {
  try {
    const result = await getGoods(authStore.user.shopId)
    if (result.code === 200) goods.value = result.data
  } catch {}
}

const loadPurchases = async () => {
  loading.value = true
  try {
    const result = await getPurchases(authStore.user.shopId)
    if (result.code === 200) purchases.value = result.data || []
    else ElMessage.error(result.message || '加载失败')
  } catch { ElMessage.error('加载失败') }
  finally { loading.value = false }
}

const handleFilter = async () => {
  loading.value = true
  try {
    let result
    if (filterGoodId.value) {
      result = await getPurchasesByGood(authStore.user.shopId, filterGoodId.value)
    } else if (dateRange.value?.length === 2) {
      result = await getPurchasesByDate(authStore.user.shopId, dateRange.value[0], dateRange.value[1])
    } else {
      await loadPurchases(); return
    }
    if (result.code === 200) purchases.value = result.data || []
    else ElMessage.error(result.message || '查询失败')
  } catch { ElMessage.error('查询失败') }
  finally { loading.value = false }
}

const handleClearFilter = () => {
  dateRange.value = null
  filterGoodId.value = null
  loadPurchases()
}

// 查询某货物上次单价
const getLastPrice = async (goodId) => {
  try {
    const result = await getPurchasesByGood(authStore.user.shopId, goodId)
    if (result.code === 200 && result.data?.length) {
      const sorted = [...result.data].sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate))
      return sorted[0].perPrice
    }
  } catch {}
  return 10
}

// 新增
const openAddDialog = () => {
  addForm.value = defaultForm()
  showAddDialog.value = true
}

// 选择货物时自动填入上次单价（新增表单）
const onAddGoodChange = async (goodId) => {
  if (!goodId) return
  addForm.value.perPrice = await getLastPrice(goodId)
}

// 选择货物时自动填入上次单价（批量录入）
const onBatchGoodChange = async (row, goodId) => {
  if (!goodId) return
  row.perPrice = await getLastPrice(goodId)
}

const handleAdd = async () => {
  if (!addForm.value.goodId) { ElMessage.warning('请选择货物'); return }
  if (!addForm.value.purchaseDate) { ElMessage.warning('请选择采购日期'); return }
  submitting.value = true
  try {
    const result = await createPurchase(authStore.user.shopId, {
      goodId: addForm.value.goodId,
      num: addForm.value.num,
      perPrice: addForm.value.perPrice,
      purchaseDate: addForm.value.purchaseDate,
      remark: addForm.value.remark || undefined
    })
    if (result.code === 200) {
      ElMessage.success('添加成功')
      ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
      showAddDialog.value = false
      handleFilter()
    } else ElMessage.error(result.message || '添加失败')
  } catch { ElMessage.error('添加失败') }
  finally { submitting.value = false }
}

// 修改
const openEditDialog = (row) => {
  editForm.value = {
    id: row.id,
    goodId: row.goodId,
    num: row.num,
    perPrice: row.perPrice,
    purchaseDate: row.purchaseDate,
    remark: row.remark || ''
  }
  showEditDialog.value = true
}

const handleUpdate = async () => {
  if (!editForm.value.goodId) { ElMessage.warning('请选择货物'); return }
  if (!editForm.value.purchaseDate) { ElMessage.warning('请选择采购日期'); return }
  submitting.value = true
  try {
    const result = await updatePurchase(authStore.user.shopId, editForm.value.id, {
      goodId: editForm.value.goodId,
      num: editForm.value.num,
      perPrice: editForm.value.perPrice,
      purchaseDate: editForm.value.purchaseDate,
      remark: editForm.value.remark || undefined
    })
    if (result.code === 200) {
      ElMessage.success('修改成功')
      ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
      showEditDialog.value = false
      handleFilter()
    } else ElMessage.error(result.message || '修改失败')
  } catch { ElMessage.error('修改失败') }
  finally { submitting.value = false }
}

// 删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除该条进货记录吗？`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const result = await deletePurchase(authStore.user.shopId, row.id)
    if (result.code === 200) { ElMessage.success('删除成功'); ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`)); handleFilter() }
    else ElMessage.error(result.message || '删除失败')
  } catch (e) { if (e !== 'cancel') ElMessage.error('删除失败') }
}

// 批量录入
const openBatchDialog = () => {
  batchRows.value = [{ goodId: null, num: 1, perPrice: 10, purchaseDate: today(), remark: '' }]
  showBatchDialog.value = true
}
const addBatchRow = () => batchRows.value.push({ goodId: null, num: 1, perPrice: 10, purchaseDate: today(), remark: '' })
const removeBatchRow = (index) => batchRows.value.splice(index, 1)

const handleBatchAdd = async () => {
  for (let i = 0; i < batchRows.value.length; i++) {
    const r = batchRows.value[i]
    if (!r.goodId) { ElMessage.warning(`第 ${i + 1} 行请选择货物`); return }
    if (!r.purchaseDate) { ElMessage.warning(`第 ${i + 1} 行请选择采购日期`); return }
  }
  submitting.value = true
  try {
    const payload = batchRows.value.map(r => ({
      goodId: r.goodId, num: r.num, perPrice: r.perPrice,
      purchaseDate: r.purchaseDate, remark: r.remark || undefined
    }))
    const result = await createPurchaseBatch(authStore.user.shopId, payload)
    if (result.code === 200) {
      ElMessage.success(`批量添加成功，共 ${result.data?.length || batchRows.value.length} 条`)
      ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
      showBatchDialog.value = false
      handleFilter()
    } else ElMessage.error(result.message || '批量添加失败')
  } catch { ElMessage.error('批量添加失败') }
  finally { submitting.value = false }
}

onMounted(() => { loadGoods(); loadPurchases() })

// ===== 图片识别 =====
const showOcrDialog = ref(false)
const ocrStep = ref(1)          // 1=上传, 2=预览
const ocrDate = ref(today())
const ocrFile = ref(null)
const ocrFileList = ref([])
const ocrLoading = ref(false)
const ocrRows = ref([])

const ocrUnmatchedCount = computed(() =>
  ocrRows.value.filter(r => !r.goodId).length
)

const onOcrFileChange = (file) => {
  ocrFile.value = file.raw
}
const onOcrFileRemove = () => {
  ocrFile.value = null
}

const openOcrDialog = () => {
  ocrStep.value = 1
  ocrDate.value = today()
  ocrFile.value = null
  ocrFileList.value = []
  ocrRows.value = []
  showOcrDialog.value = true
}

const handleOcrRecognize = async () => {
  if (!ocrFile.value) { ElMessage.warning('请先上传图片'); return }
  if (!ocrDate.value) { ElMessage.warning('请选择采购日期'); return }

  ocrLoading.value = true
  try {
    const formData = new FormData()
    formData.append('image', ocrFile.value)
    formData.append('shopId', authStore.user.shopId)
    formData.append('purchaseDate', ocrDate.value)  // 直接告知 AI 使用该日期

    const token = localStorage.getItem('token')
    const resp = await fetch(`http://localhost:8081/api/ai/recognize/purchase-order`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    })
    const result = await resp.json()

    if (result.code !== 200) {
      ElMessage.error(result.message || '识别失败')
      return
    }

    // 响应 data 为数组，字段为 snake_case
    const items = Array.isArray(result.data) ? result.data : [result.data]

    ocrRows.value = items.map(item => {
      // 用 good_name 模糊匹配本地货物列表
      let goodId = null
      if (item.good_name) {
        const keyword = item.good_name.trim().toLowerCase()
        const found = goods.value.find(g =>
          g.name.toLowerCase().includes(keyword) || keyword.includes(g.name.toLowerCase())
        )
        if (found) goodId = found.id
      }

      return {
        goodId,
        matched: !!goodId,
        num: item.quantity ?? 1,
        perPrice: item.unit_price ?? 10,
        purchaseDate: item.purchase_date || ocrDate.value,
        remark: item.remark || ''
      }
    })

    ocrStep.value = 2
  } catch (e) {
    console.error(e)
    ElMessage.error('识别请求失败，请检查网络或后端服务')
  } finally {
    ocrLoading.value = false
  }
}

const handleOcrSubmit = async () => {
  for (let i = 0; i < ocrRows.value.length; i++) {
    if (!ocrRows.value[i].goodId) { ElMessage.warning(`第 ${i + 1} 行请选择货物`); return }
    if (!ocrRows.value[i].purchaseDate) { ElMessage.warning(`第 ${i + 1} 行请选择采购日期`); return }
  }
  submitting.value = true
  try {
    const payload = ocrRows.value.map(r => ({
      goodId: r.goodId,
      num: r.num,
      perPrice: r.perPrice,
      purchaseDate: r.purchaseDate,
      remark: r.remark || undefined
    }))
    const result = await createPurchaseBatch(authStore.user.shopId, payload)
    if (result.code === 200) {
      ElMessage.success(`导入成功，共 ${result.data?.length || ocrRows.value.length} 条`)
      ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
      showOcrDialog.value = false
      handleFilter()
    } else {
      ElMessage.error(result.message || '提交失败')
    }
  } catch {
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}

// ===== Excel 导入导出 =====
const templateLoading = ref(false)
const showTemplateDialog = ref(false)
const templateMonth = ref('')
const showExcelDialog = ref(false)
const excelStep = ref(1)
const excelFile = ref(null)
const excelLoading = ref(false)
const excelResult = ref({ successCount: 0, skipCount: 0, errors: [] })

const openTemplateDialog = () => {
  templateMonth.value = ''
  showTemplateDialog.value = true
}

const handleDownloadTemplate = async () => {
  templateLoading.value = true
  try {
    const resp = await downloadPurchaseTemplate(authStore.user.shopId, templateMonth.value || undefined)
    if (!resp.ok) { ElMessage.error('下载失败'); return }
    const blob = await resp.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const disposition = resp.headers.get('Content-Disposition') || ''
    const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    a.download = match ? decodeURIComponent(match[1].replace(/['"]/g, '')) : '进货模板.xlsx'
    a.click()
    URL.revokeObjectURL(url)
    showTemplateDialog.value = false
  } catch { ElMessage.error('下载失败') }
  finally { templateLoading.value = false }
}

const openExcelImportDialog = () => {
  excelStep.value = 1
  excelFile.value = null
  excelResult.value = { successCount: 0, skipCount: 0, errors: [] }
  showExcelDialog.value = true
}

const onExcelFileChange = (file) => {
  excelFile.value = file.raw
}

const handleExcelImport = async () => {
  if (!excelFile.value) { ElMessage.warning('请先选择文件'); return }
  excelLoading.value = true
  try {
    const result = await importPurchaseExcel(authStore.user.shopId, authStore.user.id, excelFile.value)
    excelResult.value = result
    excelStep.value = 2
    if (result.successCount > 0) {
      ElMessage.success(`导入成功 ${result.successCount} 条`)
      handleFilter()
    } else {
      ElMessage.warning('没有成功导入任何记录，请检查文件内容')
    }
  } catch { ElMessage.error('导入失败') }
  finally { excelLoading.value = false }
}

</script>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

/* 移动端表格横向滚动 */
@media (max-width: 900px) {
  .filter-bar { flex-wrap: wrap; }
  .filter-bar > * { flex-shrink: 0; }
}
@media (max-width: 640px) {
  .filter-bar { gap: 0.35rem; }
  .filter-bar :deep(.el-date-editor) { width: 200px !important; }
  .filter-bar :deep(.el-select) { width: 130px !important; }
  .filter-bar :deep(.el-button) { font-size: 0.75rem; padding: 5px 10px; }
}
</style>
