<template>
  <div class="page-container" style="max-width: 1300px">
    <div class="page-header">销售记录</div>

    <!-- 筛选栏 -->
    <el-card shadow="never" class="mb-4">
      <div class="filter-bar">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 240px; flex-shrink: 0"
          clearable
          @change="loadList"
          @clear="loadList"
        />
        <el-button @click="handleReset" style="flex-shrink: 0">重置</el-button>
        <el-button style="flex-shrink: 0" @click="openTemplateDialog" :loading="templateLoading">
          <el-icon class="mr-1"><Download /></el-icon>下载模板
        </el-button>
        <el-button type="success" style="flex-shrink: 0" @click="openExcelImportDialog">
          <el-icon class="mr-1"><Upload /></el-icon>Excel导入
        </el-button>
        <div class="flex-1" />
        <!-- 统计摘要 -->
        <span class="text-sm text-slate-500 whitespace-nowrap" style="flex-shrink: 0">
          共 <b class="text-slate-700">{{ list.length }}</b> 条 &nbsp;|&nbsp;
          总收入 <b class="text-cyan-600">¥{{ totalIncome }}</b> &nbsp;
          总支出 <b class="text-orange-500">¥{{ totalExpenditure }}</b> &nbsp;
          净利润 <b :class="totalProfit >= 0 ? 'text-green-600' : 'text-red-500'">¥{{ totalProfit }}</b>
        </span>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="never">
      <el-table
        :data="list"
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
        :default-sort="{ prop: 'salesDate', order: 'descending' }"
      >
        <el-table-column prop="salesDate" label="日期" width="130" sortable />
        <el-table-column label="现金收入" width="120">
          <template #default="{ row }">¥{{ row.cash?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="线上支付" width="120">
          <template #default="{ row }">¥{{ row.onlinePayment?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="总收入" width="120">
          <template #default="{ row }">
            <span class="font-semibold text-cyan-600">¥{{ row.totalIncome?.toFixed(2) ?? '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="总支出" width="120">
          <template #default="{ row }">
            <span class="text-orange-500">¥{{ (row.totalExpenditure ?? row.expenditure)?.toFixed(2) ?? '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="净利润" width="120">
          <template #default="{ row }">
            <span :class="(row.balance ?? 0) >= 0 ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'">
              ¥{{ row.balance?.toFixed(2) ?? '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" show-overflow-tooltip>
          <template #default="{ row }">{{ row.remark || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openEdit(row)">修改</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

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

    <!-- Excel 导入对话�?-->
    <el-dialog v-model="showExcelDialog" title="Excel 导入销售记录" width="600px" :close-on-click-modal="false">
      <div v-if="excelStep === 1">
        <el-alert type="info" :closable="false" class="mb-4">
          <template #default>
            请先下载模板，填写日期、现金收入、线上收入、备注后上传。支出由系统根据进货记录自动计算，无需填写。日期超过今天或已存在记录的行将被跳过。
          </template>
        </el-alert>
        <el-upload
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
          <el-button type="primary" @click="() => { excelStep = 1; excelFile = null; loadList() }">继续导入</el-button>
        </template>
      </template>
    </el-dialog>

    <!-- 修改对话�?-->
    <el-dialog v-model="showEdit" title="修改销售记录" width="500px" :close-on-click-modal="false">
      <el-form :model="editForm" label-width="100px" label-position="left">
        <el-form-item label="日期">
          <span class="text-slate-700 font-medium">{{ editForm.salesDate }}</span>
        </el-form-item>
        <el-form-item label="现金收入 (¥)">
          <el-input-number v-model="editForm.cash" :min="0" :precision="2" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="线上支付 (¥)">
          <el-input-number v-model="editForm.onlinePayment" :min="0" :precision="2" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="预计总收入">
          <span class="text-base font-bold text-cyan-600">¥{{ (editForm.cash + editForm.onlinePayment).toFixed(2) }}</span>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="editForm.remark" placeholder="备注（可选）" maxlength="100" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEdit = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleUpdate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Upload } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { getDailySales, updateDailySales, deleteDailySales, downloadDailySalesTemplate, importDailySalesExcel } from '../../api/dailySales'

const authStore = useAuthStore()
const loading = ref(false)
const submitting = ref(false)
const list = ref([])
const dateRange = ref(null)
const showEdit = ref(false)
const editForm = ref({ salesDate: '', cash: 0, onlinePayment: 0, remark: '' })

const totalIncome = computed(() =>
  list.value.reduce((s, r) => s + (r.totalIncome || 0), 0).toFixed(2)
)
const totalExpenditure = computed(() =>
  list.value.reduce((s, r) => s + (r.totalExpenditure || r.expenditure || 0), 0).toFixed(2)
)
const totalProfit = computed(() =>
  list.value.reduce((s, r) => s + (r.balance || 0), 0).toFixed(2)
)

const loadList = async () => {
  loading.value = true
  try {
    const params = {}
    if (dateRange.value?.length === 2) {
      params.start = dateRange.value[0]
      params.end = dateRange.value[1]
    }
    const result = await getDailySales(authStore.user.shopId, params)
    if (result.code === 200) {
      list.value = (result.data || []).sort((a, b) => b.salesDate?.localeCompare(a.salesDate))
    } else {
      ElMessage.error(result.message || '加载失败')
    }
  } catch { ElMessage.error('加载失败') }
  finally { loading.value = false }
}

const handleReset = () => { dateRange.value = null; loadList() }

const openEdit = (row) => {
  editForm.value = {
    salesDate: row.salesDate,
    cash: row.cash ?? 0,
    onlinePayment: row.onlinePayment ?? 0,
    remark: row.remark ?? ''
  }
  showEdit.value = true
}

const handleUpdate = async () => {
  submitting.value = true
  try {
    await updateDailySales(authStore.user.shopId, editForm.value.salesDate, {
      salesDate: editForm.value.salesDate,
      cash: editForm.value.cash,
      onlinePayment: editForm.value.onlinePayment,
      remark: editForm.value.remark || undefined
    })
    ElMessage.success('修改成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    showEdit.value = false
    loadList()
  } catch (e) { ElMessage.error(e?.message || '修改失败') }
  finally { submitting.value = false }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.salesDate} 的销售记录吗？`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    await deleteDailySales(authStore.user.shopId, row.salesDate)
    ElMessage.success('删除成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    loadList()
  } catch (e) { if (e !== 'cancel') ElMessage.error(e?.message || '删除失败') }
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
    const resp = await downloadDailySalesTemplate(authStore.user.shopId, templateMonth.value || undefined)
    if (!resp.ok) { ElMessage.error('下载失败'); return }
    const blob = await resp.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const disposition = resp.headers.get('Content-Disposition') || ''
    const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    a.download = match ? decodeURIComponent(match[1].replace(/['"]/g, '')) : '日销售模板.xlsx'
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
    const result = await importDailySalesExcel(authStore.user.shopId, authStore.user.id, excelFile.value)
    excelResult.value = result
    excelStep.value = 2
    if (result.successCount > 0) {
      ElMessage.success(`导入成功 ${result.successCount} 条`)
      loadList()
    } else {
      ElMessage.warning('没有成功导入任何记录，请检查文件内容')
    }
  } catch { ElMessage.error('导入失败') }
  finally { excelLoading.value = false }
}

onMounted(loadList)
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
@media (max-width: 640px) {
  .filter-bar :deep(.el-date-editor) { width: 200px !important; }
  .filter-bar :deep(.el-button) { font-size: 0.75rem; padding: 5px 10px; }
}
</style>
