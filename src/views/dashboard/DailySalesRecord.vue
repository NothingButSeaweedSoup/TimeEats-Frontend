<template>
  <div class="page-container">
    <div class="page-header">本日销售情况</div>

    <!-- 今日数据卡片 -->
    <el-card shadow="never" class="mb-4">
      <div class="flex items-center justify-between mb-4">
        <div>
          <span class="text-sm text-slate-500">日期：</span>
          <span class="text-sm font-semibold text-slate-700">{{ today }}</span>
        </div>
        <div class="flex gap-2">
          <el-button v-if="!todayRecord" type="primary" :loading="submitting" @click="handleSubmit">
            提交今日销售
          </el-button>
          <template v-else>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">更新记录</el-button>
            <el-button type="danger" plain @click="handleDelete">删除记录</el-button>
          </template>
        </div>
      </div>

      <!-- 已有记录时展示统计 -->
      <div v-if="todayRecord" class="stats-grid-inline mb-6">
        <div class="stat-mini-card">
          <div class="stat-mini-label">总收入</div>
          <div class="stat-mini-value text-cyan-600">¥{{ todayRecord.totalIncome?.toFixed(2) ?? '-' }}</div>
        </div>
        <div class="stat-mini-card">
          <div class="stat-mini-label">总支出</div>
          <div class="stat-mini-value text-orange-500">¥{{ (todayRecord.totalExpenditure ?? todayRecord.expenditure)?.toFixed(2) ?? '-' }}</div>
        </div>
        <div class="stat-mini-card">
          <div class="stat-mini-label">净利润</div>
          <div class="stat-mini-value" :class="(todayRecord.balance ?? 0) >= 0 ? 'text-green-600' : 'text-red-500'">
            ¥{{ todayRecord.balance?.toFixed(2) ?? '-' }}
          </div>
        </div>
        <div class="stat-mini-card">
          <div class="stat-mini-label">备注</div>
          <div class="stat-mini-value text-slate-500 text-sm">{{ todayRecord.remark || '无' }}</div>
        </div>
      </div>

      <!-- 表单 -->
      <el-form :model="form" label-width="100px" label-position="left">
        <el-row :gutter="24">
          <el-col :xs="24" :sm="12">
            <el-form-item label="现金收入 (¥)">
              <el-input-number v-model="form.cash" :min="0" :precision="2" :step="100" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="线上支付 (¥)">
              <el-input-number v-model="form.onlinePayment" :min="0" :precision="2" :step="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" placeholder="今日销售备注（可选）" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="预计总收入">
          <span class="text-lg font-bold text-cyan-600">¥{{ (form.cash + form.onlinePayment).toFixed(2) }}</span>
          <span class="text-xs text-slate-400 ml-2">（支出由系统根据进货记录自动计算）</span>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../../stores/auth'
import { getDailySalesByDate, createDailySales, updateDailySales, deleteDailySales } from '../../api/dailySales'

const authStore = useAuthStore()
const submitting = ref(false)
const todayRecord = ref(null)

const today = new Date().toISOString().slice(0, 10)

const form = ref({ cash: 0, onlinePayment: 0, remark: '' })

const loadToday = async () => {
  try {
    const result = await getDailySalesByDate(authStore.user.shopId, today)
    if (result.code === 200 && result.data) {
      todayRecord.value = result.data
      form.value.cash = result.data.cash ?? 0
      form.value.onlinePayment = result.data.onlinePayment ?? 0
      form.value.remark = result.data.remark ?? ''
    } else {
      todayRecord.value = null
    }
  } catch {
    todayRecord.value = null
  }
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const payload = {
      salesDate: today,
      cash: form.value.cash,
      onlinePayment: form.value.onlinePayment,
      remark: form.value.remark || undefined
    }
    await (todayRecord.value
      ? updateDailySales(authStore.user.shopId, today, payload)
      : createDailySales(authStore.user.shopId, payload))
    ElMessage.success(todayRecord.value ? '更新成功' : '提交成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    await loadToday()
  } catch (e) { ElMessage.error(e?.message || '操作失败') }
  finally { submitting.value = false }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定删除今日销售记录吗？', '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    await deleteDailySales(authStore.user.shopId, today)
    ElMessage.success('删除成功')
    ;['short','monthly','yearly'].forEach(t => localStorage.removeItem(`data_analysis_cache_${t}`))
    todayRecord.value = null
    form.value = { cash: 0, onlinePayment: 0, remark: '' }
  } catch (e) { if (e !== 'cancel') ElMessage.error(e?.message || '删除失败') }
}

onMounted(loadToday)
</script>

<style scoped>
.stat-mini-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.75rem 1rem;
}
.stat-mini-label { font-size: 0.75rem; color: #94a3b8; margin-bottom: 4px; }
.stat-mini-value { font-size: 1.1rem; font-weight: 600; }

.stats-grid-inline {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}
@media (max-width: 640px) {
  .stats-grid-inline { grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
  .stat-mini-card { padding: 0.5rem 0.75rem; }
  .stat-mini-value { font-size: 0.95rem; }
}
</style>
