<template>
  <div class="page-container">
    <div class="page-header">本月支出</div>

    <el-card shadow="never">
      <div class="flex items-center justify-between mb-4">
        <div>
          <span class="text-sm text-slate-500">月份：</span>
          <span class="text-sm font-semibold text-slate-700">{{ thisMonth }}</span>
        </div>
        <div class="flex gap-2">
          <el-button v-if="!record" type="primary" :loading="submitting" @click="handleSubmit">提交本月支出</el-button>
          <template v-else>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">更新记录</el-button>
            <el-button type="danger" plain @click="handleDelete">删除记录</el-button>
          </template>
        </div>
      </div>

      <!-- 已有记录统计 -->
      <div v-if="record" class="stats-grid-inline mb-5">
        <div class="stat-mini-card" v-for="item in statItems" :key="item.label">
          <div class="stat-mini-label">{{ item.label }}</div>
          <div class="stat-mini-value" :class="item.color">¥{{ item.value }}</div>
        </div>
      </div>

      <!-- 表单 -->
      <el-form :model="form" label-width="90px" label-position="left">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="租金 (¥)">
              <el-input-number v-model="form.rent" :min="0" :precision="2" :step="500" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="水费 (¥)">
              <el-input-number v-model="form.waterFee" :min="0" :precision="2" :step="50" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="电费 (¥)">
              <el-input-number v-model="form.electricFee" :min="0" :precision="2" :step="50" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="工资总额 (¥)">
              <el-input-number v-model="form.salaryTotal" :min="0" :precision="2" :step="1000" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="税费 (¥)">
              <el-input-number v-model="form.taxesFee" :min="0" :precision="2" :step="100" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="其他费用 (¥)">
              <el-input-number v-model="form.otherFee" :min="0" :precision="2" :step="100" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="16">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="备注（可选）" maxlength="100" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="预计总支出">
              <span class="text-base font-bold text-orange-500">¥{{ previewTotal }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import { getMonthlyExpenseByMonth, createMonthlyExpense, updateMonthlyExpense, deleteMonthlyExpense } from '../../api/monthlyExpense'

const authStore = useAuthStore()
const submitting = ref(false)
const record = ref(null)

const now = new Date()
const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
const thisMonthDay = `${thisMonth}-01`

const defaultForm = () => ({ rent: 0, waterFee: 0, electricFee: 0, salaryTotal: 0, taxesFee: 0, otherFee: 0, remark: '' })
const form = ref(defaultForm())

const previewTotal = computed(() =>
  (form.value.rent + form.value.waterFee + form.value.electricFee +
   form.value.salaryTotal + form.value.taxesFee + form.value.otherFee).toFixed(2)
)

const statItems = computed(() => {
  if (!record.value) return []
  return [
    { label: '租金', value: record.value.rent?.toFixed(2) ?? '-', color: 'text-slate-700' },
    { label: '水电费', value: ((record.value.waterFee ?? 0) + (record.value.electricFee ?? 0)).toFixed(2), color: 'text-slate-700' },
    { label: '工资', value: record.value.salaryTotal?.toFixed(2) ?? '-', color: 'text-slate-700' },
    { label: '总支出', value: record.value.totalExpense?.toFixed(2) ?? '-', color: 'text-orange-500' },
  ]
})

const loadRecord = async () => {
  try {
    const res = await getMonthlyExpenseByMonth(authStore.user.shopId, thisMonth)
    record.value = res.data ?? null
    if (res.data) {
      const d = res.data
      form.value = {
        rent: d.rent ?? 0, waterFee: d.waterFee ?? 0, electricFee: d.electricFee ?? 0,
        salaryTotal: d.salaryTotal ?? 0, taxesFee: d.taxesFee ?? 0, otherFee: d.otherFee ?? 0,
        remark: d.remark ?? ''
      }
    }
  } catch { record.value = null }
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const payload = { expenseMonth: thisMonthDay, ...form.value, remark: form.value.remark || undefined }
    await (record.value
      ? updateMonthlyExpense(authStore.user.shopId, thisMonth, payload)
      : createMonthlyExpense(authStore.user.shopId, payload))
    ElMessage.success(record.value ? '更新成功' : '提交成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    await loadRecord()
  } catch (e) { ElMessage.error(e?.message || '操作失败') }
  finally { submitting.value = false }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定删除本月支出记录吗？', '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    await deleteMonthlyExpense(authStore.user.shopId, thisMonth)
    ElMessage.success('删除成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    record.value = null; form.value = defaultForm()
  } catch (e) { if (e !== 'cancel') ElMessage.error(e?.message || '删除失败') }
}

onMounted(loadRecord)
</script>

<style scoped>
.stat-mini-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.75rem 1rem; }
.stat-mini-label { font-size: 0.75rem; color: #94a3b8; margin-bottom: 4px; }
.stat-mini-value { font-size: 1.1rem; font-weight: 600; }

.stats-grid-inline {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.75rem;
}
@media (max-width: 640px) {
  .stats-grid-inline { grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
  .stat-mini-card { padding: 0.5rem 0.75rem; }
  .stat-mini-value { font-size: 0.95rem; }
}
</style>
