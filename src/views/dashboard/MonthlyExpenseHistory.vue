<template>
  <div class="page-container">
    <div class="page-header">历史月度支出</div>

    <el-card shadow="never">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-semibold text-slate-700">新增历史记录</span>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">提交</el-button>
      </div>
      <el-form :model="form" label-width="90px" label-position="left">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="月份">
              <el-date-picker v-model="form.expenseMonth" type="month" value-format="YYYY-MM"
                placeholder="选择月份" :disabled-date="disableFuture" style="width:100%" />
            </el-form-item>
          </el-col>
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
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="预计总支出">
              <span class="text-base font-bold text-orange-500">¥{{ previewTotal }}</span>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="备注（可选）" maxlength="100" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import { getMonthlyExpenseByMonth, createMonthlyExpense, updateMonthlyExpense } from '../../api/monthlyExpense'

const authStore = useAuthStore()
const submitting = ref(false)

const defaultForm = () => ({ expenseMonth: '', rent: 0, waterFee: 0, electricFee: 0, salaryTotal: 0, taxesFee: 0, otherFee: 0, remark: '' })
const form = ref(defaultForm())

const disableFuture = (date) => {
  const now = new Date()
  return date > new Date(now.getFullYear(), now.getMonth(), 1)
}

const previewTotal = computed(() =>
  (form.value.rent + form.value.waterFee + form.value.electricFee +
   form.value.salaryTotal + form.value.taxesFee + form.value.otherFee).toFixed(2)
)

const clearAnalysisCache = () => {
  ['short', 'monthly', 'yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
}

const handleSubmit = async () => {
  if (!form.value.expenseMonth) { ElMessage.warning('请选择月份'); return }
  submitting.value = true
  try {
    let exists = false
    let existingRecord = null
    try {
      const check = await getMonthlyExpenseByMonth(authStore.user.shopId, form.value.expenseMonth)
      if (check.code === 200 && check.data) { exists = true; existingRecord = check.data }
    } catch { exists = false }

    if (exists) {
      try {
        await ElMessageBox.confirm(
          `${form.value.expenseMonth} 已有支出记录（总支出 ¥${existingRecord.totalExpense ?? '-'}），是否覆盖更新？`,
          '记录已存在',
          { confirmButtonText: '覆盖更新', cancelButtonText: '取消', type: 'warning' }
        )
      } catch { submitting.value = false; return }
    }
    const payload = {
      expenseMonth: `${form.value.expenseMonth.slice(0, 7)}-01`,
      rent: form.value.rent, waterFee: form.value.waterFee, electricFee: form.value.electricFee,
      salaryTotal: form.value.salaryTotal, taxesFee: form.value.taxesFee, otherFee: form.value.otherFee,
      remark: form.value.remark || undefined
    }
    const result = exists
      ? await updateMonthlyExpense(authStore.user.shopId, form.value.expenseMonth, payload)
      : await createMonthlyExpense(authStore.user.shopId, payload)
    if (result.code === 200) {
      ElMessage.success(exists ? '更新成功' : '新增成功')
      clearAnalysisCache()
      form.value = defaultForm()
    } else {
      ElMessage.error(result.message || '操作失败')
    }
  } catch (e) { ElMessage.error(e?.message || '操作失败') }
  finally { submitting.value = false }
}
</script>
