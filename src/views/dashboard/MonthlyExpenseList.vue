<template>
  <div class="page-container" style="max-width: 1300px">
    <div class="page-header">月度支出记录</div>

    <!-- 筛选栏 -->
    <el-card shadow="never" class="mb-4">
      <div class="filter-bar">
        <el-date-picker v-model="startMonth" type="month" value-format="YYYY-MM"
          placeholder="开始月份" style="width: 150px; flex-shrink: 0" clearable @change="loadList" />
        <span class="text-slate-400" style="flex-shrink: 0">至</span>
        <el-date-picker v-model="endMonth" type="month" value-format="YYYY-MM"
          placeholder="结束月份" style="width: 150px; flex-shrink: 0" clearable @change="loadList" />
        <el-button @click="handleReset" style="flex-shrink: 0">重置</el-button>
        <div class="flex-1" />
        <span class="text-sm text-slate-500 whitespace-nowrap" style="flex-shrink: 0">
          共 <b class="text-slate-700">{{ list.length }}</b> 条 &nbsp;|&nbsp;
          总支出 <b class="text-orange-500">¥{{ totalExpense }}</b>
        </span>
      </div>
    </el-card>

    <!-- 表格 -->
    <el-card shadow="never">
      <el-table :data="list" v-loading="loading" stripe style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
        :default-sort="{ prop: 'expenseMonth', order: 'descending' }">
        <el-table-column prop="expenseMonth" label="月份" width="110" sortable />
        <el-table-column label="租金" width="100">
          <template #default="{ row }">¥{{ row.rent?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="水费" width="90">
          <template #default="{ row }">¥{{ row.waterFee?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="电费" width="90">
          <template #default="{ row }">¥{{ row.electricFee?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="工资" width="110">
          <template #default="{ row }">¥{{ row.salaryTotal?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="税费" width="90">
          <template #default="{ row }">¥{{ row.taxesFee?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="其他" width="90">
          <template #default="{ row }">¥{{ row.otherFee?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="总支出" width="120">
          <template #default="{ row }">
            <span class="font-semibold text-orange-500">¥{{ row.totalExpense?.toFixed(2) ?? '-' }}</span>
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

    <!-- 修改对话框 -->
    <el-dialog v-model="showEdit" title="修改月度支出记录" width="600px" :close-on-click-modal="false">
      <el-form :model="editForm" label-width="90px" label-position="left">
        <el-form-item label="月份">
          <span class="text-slate-700 font-medium">{{ editForm.expenseMonth }}</span>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="租金 (¥)">
              <el-input-number v-model="editForm.rent" :min="0" :precision="2" :step="500" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="水费 (¥)">
              <el-input-number v-model="editForm.waterFee" :min="0" :precision="2" :step="50" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="电费 (¥)">
              <el-input-number v-model="editForm.electricFee" :min="0" :precision="2" :step="50" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="工资总额 (¥)">
              <el-input-number v-model="editForm.salaryTotal" :min="0" :precision="2" :step="1000" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="税费 (¥)">
              <el-input-number v-model="editForm.taxesFee" :min="0" :precision="2" :step="100" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="其他费用 (¥)">
              <el-input-number v-model="editForm.otherFee" :min="0" :precision="2" :step="100" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="editForm.remark" placeholder="备注（可选）" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="预计总支出">
          <span class="text-base font-bold text-orange-500">¥{{ editPreviewTotal }}</span>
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
import { useAuthStore } from '../../stores/auth'
import { getMonthlyExpenses, updateMonthlyExpense, deleteMonthlyExpense } from '../../api/monthlyExpense'

const authStore = useAuthStore()
const loading = ref(false)
const submitting = ref(false)
const list = ref([])
const startMonth = ref(null)
const endMonth = ref(null)
const showEdit = ref(false)
const editForm = ref({ expenseMonth: '', rent: 0, waterFee: 0, electricFee: 0, salaryTotal: 0, taxesFee: 0, otherFee: 0, remark: '' })

const totalExpense = computed(() =>
  list.value.reduce((s, r) => s + (r.totalExpense || 0), 0).toFixed(2)
)

const editPreviewTotal = computed(() =>
  (editForm.value.rent + editForm.value.waterFee + editForm.value.electricFee +
   editForm.value.salaryTotal + editForm.value.taxesFee + editForm.value.otherFee).toFixed(2)
)

const loadList = async () => {
  loading.value = true
  try {
    const params = {}
    if (startMonth.value) params.start = startMonth.value
    if (endMonth.value) params.end = endMonth.value
    const result = await getMonthlyExpenses(authStore.user.shopId, params)
    if (result.code === 200) {
      list.value = (result.data || []).sort((a, b) => (b.expenseMonth ?? '').localeCompare(a.expenseMonth ?? ''))
    } else ElMessage.error(result.message || '加载失败')
  } catch { ElMessage.error('加载失败') }
  finally { loading.value = false }
}

const handleReset = () => { startMonth.value = null; endMonth.value = null; loadList() }

const openEdit = (row) => {
  // 后端可能返回 YYYY-MM-DD，截取前7位统一为 YYYY-MM
  const month = (row.expenseMonth ?? '').slice(0, 7)
  editForm.value = {
    expenseMonth: month,
    rent: row.rent ?? 0, waterFee: row.waterFee ?? 0, electricFee: row.electricFee ?? 0,
    salaryTotal: row.salaryTotal ?? 0, taxesFee: row.taxesFee ?? 0, otherFee: row.otherFee ?? 0,
    remark: row.remark ?? ''
  }
  showEdit.value = true
}

const handleUpdate = async () => {
  submitting.value = true
  try {
    const payload = {
      expenseMonth: `${editForm.value.expenseMonth}-01`,
      rent: editForm.value.rent, waterFee: editForm.value.waterFee, electricFee: editForm.value.electricFee,
      salaryTotal: editForm.value.salaryTotal, taxesFee: editForm.value.taxesFee, otherFee: editForm.value.otherFee,
      remark: editForm.value.remark || undefined
    }
    await updateMonthlyExpense(authStore.user.shopId, editForm.value.expenseMonth, payload)
    ElMessage.success('修改成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    showEdit.value = false
    loadList()
  } catch (e) {
    ElMessage.error(e?.message || '修改失败')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.expenseMonth} 的支出记录吗？`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const result = await deleteMonthlyExpense(authStore.user.shopId, row.expenseMonth)
    if (result.code === 200) {
      ElMessage.success('删除成功')
      ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
      loadList()
    }
    else ElMessage.error(result.message || '删除失败')
  } catch (e) { if (e !== 'cancel') ElMessage.error('删除失败') }
}

onMounted(loadList)
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
@media (max-width: 640px) {
  .filter-bar :deep(.el-date-editor) { width: 130px !important; }
  .filter-bar :deep(.el-button) { font-size: 0.75rem; padding: 5px 10px; }
}
</style>
