<template>
  <div class="page-container" style="max-width: 1300px">
    <div class="page-header">销售记录</div>

    <!-- 筛选栏 -->
    <el-card shadow="never" class="mb-4">
      <div class="flex items-center gap-2" style="flex-wrap: nowrap">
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

    <!-- 修改对话框 -->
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
import { useAuthStore } from '../../stores/auth'
import { getDailySales, updateDailySales, deleteDailySales } from '../../api/dailySales'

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
    const result = await updateDailySales(authStore.user.shopId, editForm.value.salesDate, {
      salesDate: editForm.value.salesDate,
      cash: editForm.value.cash,
      onlinePayment: editForm.value.onlinePayment,
      remark: editForm.value.remark || undefined
    })
    if (result.code === 200) {
      ElMessage.success('修改成功')
      showEdit.value = false
      loadList()
    } else ElMessage.error(result.message || '修改失败')
  } catch { ElMessage.error('修改失败') }
  finally { submitting.value = false }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.salesDate} 的销售记录吗？`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const result = await deleteDailySales(authStore.user.shopId, row.salesDate)
    if (result.code === 200) { ElMessage.success('删除成功'); loadList() }
    else ElMessage.error(result.message || '删除失败')
  } catch (e) { if (e !== 'cancel') ElMessage.error('删除失败') }
}

onMounted(loadList)
</script>
