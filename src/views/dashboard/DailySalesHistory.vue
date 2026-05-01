<template>
  <div class="page-container">
    <div class="page-header">历史日销售情况</div>

    <!-- 新增表单 -->
    <el-card shadow="never" class="mb-4">
      <div class="flex items-center justify-between mb-3">
        <span class="text-sm font-semibold text-slate-700">新增历史记录</span>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">提交</el-button>
      </div>
      <el-form :model="form" label-width="100px" label-position="left">
        <el-row :gutter="24">
          <el-col :xs="24" :sm="8">
            <el-form-item label="日期">
              <el-date-picker
                v-model="form.salesDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                :disabled-date="disableFuture"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="8">
            <el-form-item label="现金收入 (¥)">
              <el-input-number v-model="form.cash" :min="0" :precision="2" :step="100" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="8">
            <el-form-item label="线上支付 (¥)">
              <el-input-number v-model="form.onlinePayment" :min="0" :precision="2" :step="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :xs="24" :sm="8">
            <el-form-item label="预计总收入">
              <span class="text-base font-bold text-cyan-600">¥{{ (form.cash + form.onlinePayment).toFixed(2) }}</span>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="16">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="备注（可选）" maxlength="100" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import { getDailySalesByDate, createDailySales, updateDailySales } from '../../api/dailySales'

const authStore = useAuthStore()
const submitting = ref(false)

const form = ref({ salesDate: '', cash: 0, onlinePayment: 0, remark: '' })

const disableFuture = (date) => date > new Date()

const handleSubmit = async () => {
  if (!form.value.salesDate) { ElMessage.warning('请选择日期'); return }

  submitting.value = true
  try {
    // 先检查该日期是否已有记录
    let exists = false
    let existingRecord = null
    try {
      const checkResult = await getDailySalesByDate(authStore.user.shopId, form.value.salesDate)
      if (checkResult.code === 200 && checkResult.data) {
        exists = true
        existingRecord = checkResult.data
      }
    } catch {
      // 查不到记录时后端可能返回400，视为不存在
      exists = false
    }

    if (exists) {
      try {
        await ElMessageBox.confirm(
          `${form.value.salesDate} 已有销售记录（收入 ¥${existingRecord.totalIncome ?? '-'}），是否覆盖更新？`,
          '记录已存在',
          { confirmButtonText: '覆盖更新', cancelButtonText: '取消', type: 'warning' }
        )
      } catch { submitting.value = false; return }
    }

    const payload = {
      salesDate: form.value.salesDate,
      cash: form.value.cash,
      onlinePayment: form.value.onlinePayment,
      remark: form.value.remark || undefined
    }

    const result = exists
      ? await updateDailySales(authStore.user.shopId, form.value.salesDate, payload)
      : await createDailySales(authStore.user.shopId, payload)

    if (result.code === 200) {
      ElMessage.success(exists ? '更新成功' : '新增成功')
      ['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
      form.value = { salesDate: '', cash: 0, onlinePayment: 0, remark: '' }
    } else {
      ElMessage.error(result.message || '操作失败')
    }
  } catch (e) {
    ElMessage.error(e?.message || '操作失败')
  } finally {
    submitting.value = false
  }
}
</script>
