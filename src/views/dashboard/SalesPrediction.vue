<template>
  <div class="prediction-page">
    <h2 class="page-title">销量预测</h2>

    <!-- 控制区 -->
    <el-card shadow="never" class="control-card">
      <el-row :gutter="16" align="middle">
        <el-col :span="6">
          <el-form-item label="预测日期">
            <el-date-picker
              v-model="targetDate"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              :disabled-date="disabledDate"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" :loading="predicting" @click="handlePredict">
            {{ predicting ? '预测中...' : '开始预测' }}
          </el-button>
        </el-col>
        <el-col :span="4">
          <el-button :loading="predicting" @click="handleBatchPredict">
            预测未来7天
          </el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 历史数据 -->
    <el-card v-if="history.length" shadow="never" class="data-card">
      <template #header><span class="card-title">历史销量（预测日期前 14 天）</span></template>
      <div class="chart-container" ref="historyChartRef"></div>
      <el-table :data="historyTableData" size="small" stripe max-height="260">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="cash" label="现金收入(元)" />
        <el-table-column prop="online" label="线上支付(元)" />
        <el-table-column prop="total" label="总收入(元)">
          <template #default="{ row }"><strong>¥{{ row.total }}</strong></template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 预测结果 -->
    <el-card v-if="prediction" shadow="never" class="data-card prediction-card">
      <template #header>
        <span class="card-title">预测结果 — {{ prediction.targetDate }}</span>
        <el-tag v-if="!prediction.modelReady" type="warning" style="margin-left:8px">模型未训练</el-tag>
      </template>

      <el-row :gutter="16" class="prediction-stats">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">XGBoost 基线</div>
            <div class="stat-value baseline">¥{{ formatNum(prediction.baseline) }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">LLM 修正系数</div>
            <div class="stat-value" :class="correctionClass">{{ correctionPct }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">修正金额</div>
            <div class="stat-value" :class="correctionClass">¥{{ formatNum(prediction.correctionAmount) }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item highlight">
            <div class="stat-label">最终预测</div>
            <div class="stat-value final">¥{{ formatNum(prediction.finalPrediction) }}</div>
          </div>
        </el-col>
      </el-row>

      <div v-if="prediction.reasoning" class="reasoning-box">
        <el-icon><InfoFilled /></el-icon>
        <span>{{ prediction.reasoning }}</span>
      </div>
    </el-card>

    <!-- 批量预测图表 -->
    <el-card v-if="batchPredictions.length" shadow="never" class="data-card">
      <template #header><span class="card-title">7 日预测趋势</span></template>
      <div class="chart-container" ref="batchChartRef"></div>
    </el-card>

    <!-- 录入实际值弹窗 -->
    <el-dialog v-model="actualDialogVisible" title="录入实际销售额" width="400px">
      <el-form>
        <el-form-item label="预测日期">{{ prediction?.targetDate }}</el-form-item>
        <el-form-item label="预测金额">¥{{ formatNum(prediction?.finalPrediction) }}</el-form-item>
        <el-form-item label="实际总收入(元)">
          <el-input-number v-model="actualAmount" :min="0" :precision="2" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="actualDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitActual">确认录入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { InfoFilled } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { predictSingle, predictBatch, recordActual } from '../../api/prediction'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()
const targetDate = ref('')
const predicting = ref(false)
const prediction = ref(null)
const history = ref([])
const batchPredictions = ref([])
const actualDialogVisible = ref(false)
const actualAmount = ref(0)
const historyChartRef = ref(null)
const batchChartRef = ref(null)
let historyChart = null
let batchChart = null

const disabledDate = (date) => {
  return date.getTime() < Date.now() - 86400000
}

const historyTableData = computed(() =>
  history.value.map(h => ({
    date: h.salesDate,
    cash: h.cash?.toFixed(2) || '0.00',
    online: h.onlinePayment?.toFixed(2) || '0.00',
    total: h.totalIncome?.toFixed(2) || '0.00'
  }))
)

const correctionPct = computed(() => {
  if (!prediction.value?.correctionCoeff) return '0.00%'
  const v = (prediction.value.correctionCoeff * 100).toFixed(2)
  return (v > 0 ? '+' : '') + v + '%'
})

const correctionClass = computed(() => {
  if (!prediction.value?.correctionCoeff) return ''
  return prediction.value.correctionCoeff > 0 ? 'positive' : 'negative'
})

function formatNum(val) {
  if (val == null) return '0.00'
  return Number(val).toFixed(2)
}

async function handlePredict() {
  if (!targetDate.value) { ElMessage.warning('请选择预测日期'); return }
  predicting.value = true
  try {
    const res = await predictSingle(authStore.user.shopId, { targetDate: targetDate.value })
    if (res.code === 200) {
      prediction.value = res.data.prediction
      history.value = res.data.history || []
      batchPredictions.value = []
      await nextTick()
      renderHistoryChart()
    } else {
      ElMessage.error(res.message || '预测失败')
    }
  } catch (e) {
    ElMessage.error(e.message || '预测失败')
  } finally { predicting.value = false }
}

async function handleBatchPredict() {
  if (!targetDate.value) { ElMessage.warning('请选择起始日期'); return }
  predicting.value = true
  try {
    const res = await predictBatch(authStore.user.shopId, { targetDate: targetDate.value })
    if (res.code === 200) {
      batchPredictions.value = res.data.predictions || []
      history.value = res.data.history || []
      prediction.value = batchPredictions.value[0] || null
      await nextTick()
      renderBatchChart()
    } else {
      ElMessage.error(res.message || '预测失败')
    }
  } catch (e) {
    ElMessage.error(e.message || '预测失败')
  } finally { predicting.value = false }
}

function renderHistoryChart() {
  if (!historyChartRef.value || !history.value.length) return
  if (!historyChart) historyChart = echarts.init(historyChartRef.value)
  const dates = history.value.map(h => h.salesDate).reverse()
  const totals = history.value.map(h => h.totalIncome).reverse()
  historyChart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', name: '元' },
    series: [{ name: '历史销量', type: 'line', data: totals, smooth: true, color: '#06b6d4' }],
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true }
  }, true)
}

function renderBatchChart() {
  if (!batchChartRef.value || !batchPredictions.value.length) return
  if (!batchChart) batchChart = echarts.init(batchChartRef.value)
  const allDates = []
  const allBaseline = []
  const allFinal = []

  // Add history data
  history.value.forEach(h => {
    allDates.push(h.salesDate)
    allBaseline.push(null)
    allFinal.push(h.totalIncome)
  })

  // Add prediction data
  batchPredictions.value.forEach(p => {
    allDates.push(p.targetDate)
    allBaseline.push(p.baseline)
    allFinal.push(p.finalPrediction)
  })

  batchChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['历史实际', '基线预测', '最终预测'] },
    xAxis: { type: 'category', data: allDates },
    yAxis: { type: 'value', name: '元' },
    series: [
      { name: '历史实际', type: 'line', data: allFinal.map((v, i) => i < history.value.length ? v : null), smooth: true, color: '#06b6d4' },
      { name: '基线预测', type: 'line', data: allBaseline, smooth: true, lineStyle: { type: 'dashed' }, color: '#94a3b8' },
      { name: '最终预测', type: 'line', data: allFinal.map((v, i) => i >= history.value.length ? v : null), smooth: true, color: '#f59e0b', connectNulls: true }
    ],
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true }
  }, true)
}

async function submitActual() {
  if (!actualAmount.value) { ElMessage.warning('请输入实际金额'); return }
  try {
    const res = await recordActual(authStore.user.shopId, {
      predictionId: prediction.value.id,
      targetDate: prediction.value.targetDate,
      actual: actualAmount.value
    })
    if (res.code === 200) {
      ElMessage.success(res.message || '实际销售额已录入')
      actualDialogVisible.value = false
      actualAmount.value = 0
    } else {
      ElMessage.error(res.message || '录入失败')
    }
  } catch (e) {
    ElMessage.error(e.message || '录入失败')
  }
}

onMounted(() => {
  const t = new Date()
  t.setDate(t.getDate() + 1)
  targetDate.value = t.toISOString().split('T')[0]
})

onUnmounted(() => {
  historyChart?.dispose()
  batchChart?.dispose()
})
</script>

<style scoped>
.prediction-page { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
.control-card { margin-bottom: 1rem; border: 1px solid #e2e8f0; border-radius: 0.875rem; }
.data-card { margin-bottom: 1rem; border: 1px solid #e2e8f0; border-radius: 0.875rem; }
.card-title { font-weight: 600; color: #0f172a; }
.chart-container { width: 100%; height: 300px; margin-bottom: 1rem; }

.prediction-stats { margin-bottom: 1rem; }
.stat-item { text-align: center; padding: 1rem; background: #f8fafc; border-radius: 0.75rem; }
.stat-item.highlight { background: linear-gradient(135deg, #ecfeff, #f0f9ff); border: 1px solid #67e8f9; }
.stat-label { font-size: 0.8rem; color: #64748b; margin-bottom: 0.25rem; }
.stat-value { font-size: 1.5rem; font-weight: 700; color: #0f172a; }
.stat-value.positive { color: #16a34a; }
.stat-value.negative { color: #dc2626; }
.stat-value.final { color: #0891b2; font-size: 1.8rem; }

.reasoning-box {
  display: flex; align-items: flex-start; gap: 0.5rem;
  padding: 0.75rem 1rem; background: #fffbeb; border-radius: 0.5rem;
  border-left: 3px solid #f59e0b; color: #92400e; font-size: 0.85rem;
}
</style>
