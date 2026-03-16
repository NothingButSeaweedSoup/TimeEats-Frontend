<template>
  <div class="page-container" style="max-width: 1200px">
    <div class="page-header">数据分析</div>

    <!-- 子功能 Tab -->
    <el-tabs v-model="activeTab" class="mb-4" @tab-change="onTabChange">
      <el-tab-pane label="短期分析" name="short" />
      <el-tab-pane label="月度分析" name="monthly" />
      <el-tab-pane label="年度分析" name="yearly" />
    </el-tabs>

    <!-- 参数选择区 -->
    <el-card shadow="never" class="mb-4">
      <div class="flex items-center gap-3" style="flex-wrap: nowrap">

        <!-- 短期 -->
        <template v-if="activeTab === 'short'">
          <span class="text-sm text-slate-600 font-medium whitespace-nowrap">时间范围</span>
          <div class="range-tabs">
            <button v-for="opt in shortRangeOptions" :key="opt.value"
              :class="['range-tab', shortForm.rangeType === opt.value ? 'range-tab-active' : '']"
              @click="shortForm.rangeType = opt.value">{{ opt.label }}</button>
          </div>
          <span class="text-sm text-slate-500 whitespace-nowrap">截止日期</span>
          <el-date-picker v-model="shortForm.date" type="date" value-format="YYYY-MM-DD"
            placeholder="选择日期" style="width: 145px; flex-shrink: 0" />
        </template>

        <!-- 月度 -->
        <template v-else-if="activeTab === 'monthly'">
          <span class="text-sm text-slate-600 font-medium whitespace-nowrap">时间范围</span>
          <div class="range-tabs">
            <button v-for="opt in monthlyRangeOptions" :key="opt.value"
              :class="['range-tab', monthlyForm.rangeType === opt.value ? 'range-tab-active' : '']"
              @click="monthlyForm.rangeType = opt.value">{{ opt.label }}</button>
          </div>
          <span class="text-sm text-slate-500 whitespace-nowrap">截止月份</span>
          <el-date-picker v-model="monthlyForm.yearMonth" type="month" value-format="YYYY-MM"
            placeholder="选择月份" style="width: 145px; flex-shrink: 0" />
        </template>

        <!-- 年度 -->
        <template v-else>
          <span class="text-sm text-slate-600 font-medium whitespace-nowrap">分析年份</span>
          <el-date-picker v-model="yearlyForm.year" type="year" value-format="YYYY"
            placeholder="选择年份" style="width: 145px; flex-shrink: 0" />
        </template>

        <el-button type="primary" :loading="submitting" :disabled="!!currentTask.taskId"
          style="flex-shrink: 0" @click="handleSubmit">
          <el-icon class="mr-1"><DataAnalysis /></el-icon>开始分析
        </el-button>
        <el-button v-if="currentTask.taskId" plain style="flex-shrink: 0" @click="handleCancelPolling">
          放弃等待
        </el-button>
      </div>
    </el-card>

    <!-- 任务状态 -->
    <el-card v-if="currentTask.taskId && !currentResult" shadow="never" class="mb-4">
      <div class="flex items-center gap-4">
        <el-icon class="is-loading" style="font-size:20px;color:#0891b2"><Loading /></el-icon>
        <div>
          <div class="text-sm font-semibold text-slate-700">
            <template v-if="currentTask.status === 'PENDING'">
              排队等待中
              <el-tag size="small" type="info" class="ml-2">前方还有 {{ currentTask.position }} 个任务</el-tag>
            </template>
            <template v-else-if="currentTask.status === 'PROCESSING'">AI 正在分析经营数据...</template>
            <template v-else>正在提交任务...</template>
          </div>
          <div class="text-xs text-slate-400 mt-1">可以离开此页面，回来后会自动恢复进度</div>
        </div>
      </div>
    </el-card>

    <!-- 分析结果 -->
    <template v-if="currentResult">
      <div class="stats-grid mb-4">
        <div class="stat-card-item">
          <span class="stat-card-label">总收入</span>
          <span class="stat-card-value" style="color:#0891b2">¥{{ fmt(currentResult.totalIncome) }}</span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">总支出</span>
          <span class="stat-card-value" style="color:#ea580c">¥{{ fmt(currentResult.totalExpenditure) }}</span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">净利润</span>
          <span class="stat-card-value" :style="{ color: currentResult.totalProfit >= 0 ? '#16a34a' : '#ef4444' }">
            ¥{{ fmt(currentResult.totalProfit) }}
          </span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">净利润率</span>
          <span class="stat-card-value" :style="{ color: (currentResult.profitRate ?? 0) >= 0 ? '#0891b2' : '#ef4444' }">
            {{ currentResult.profitRate != null ? currentResult.profitRate.toFixed(1) + '%' : '-' }}
          </span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">日均收入</span>
          <span class="stat-card-value" style="color:#7c3aed">¥{{ fmt(currentResult.averageDailyIncome) }}</span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">统计天数</span>
          <span class="stat-card-value" style="color:#475569">{{ currentResult.dataSummary?.dayCount ?? '-' }} 天</span>
        </div>
      </div>

      <el-card shadow="never" class="mb-4">
        <div class="flex items-center gap-6 text-sm text-slate-500">
          <span>分析区间：<b class="text-slate-700">{{ currentResult.startDate }}</b> 至 <b class="text-slate-700">{{ currentResult.endDate }}</b></span>
          <span>销售记录：<b class="text-slate-700">{{ currentResult.dataSummary?.salesRecordCount ?? '-' }}</b> 条</span>
          <span>进货记录：<b class="text-slate-700">{{ currentResult.dataSummary?.purchaseRecordCount ?? '-' }}</b> 条</span>
        </div>
      </el-card>

      <el-card shadow="never">
        <template #header>
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4" style="color:#0891b2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span class="text-sm font-semibold text-slate-700">AI 分析报告</span>
            <el-button link type="primary" size="small" class="ml-auto" @click="handleClearResult">重新分析</el-button>
          </div>
        </template>
        <div class="analysis-text markdown-body" v-html="renderedAnalysis"></div>
      </el-card>
    </template>

    <!-- 空状态 -->
    <el-card v-else-if="!currentTask.taskId" shadow="never">
      <el-empty description="配置参数后点击「开始分析」" :image-size="80" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { DataAnalysis, Loading } from '@element-plus/icons-vue'
import { marked } from 'marked'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'

const authStore = useAuthStore()
const submitting = ref(false)
const activeTab = ref('short')

const today = new Date().toISOString().slice(0, 10)
const thisMonth = today.slice(0, 7)
const thisYear = today.slice(0, 4)

// 各 tab 的表单参数
const shortForm = ref({ date: today, rangeType: '7d' })
const monthlyForm = ref({ yearMonth: thisMonth, rangeType: '1m' })
const yearlyForm = ref({ year: thisYear })

const shortRangeOptions = [
  { label: '近3天', value: '3d' },
  { label: '近7天', value: '7d' },
  { label: '近14天', value: '14d' },
]
const monthlyRangeOptions = [
  { label: '近1月', value: '1m' },
  { label: '近3月', value: '3m' },
]

const fmt = (v) => v != null ? Number(v).toFixed(2) : '-'

// 每个 tab 独立的结果和任务状态
const results = ref({ short: null, monthly: null, yearly: null })
const tasks = ref({
  short:   { taskId: null, status: null, position: 0 },
  monthly: { taskId: null, status: null, position: 0 },
  yearly:  { taskId: null, status: null, position: 0 },
})

const currentResult = computed(() => results.value[activeTab.value])
const currentTask   = computed(() => tasks.value[activeTab.value])

const renderedAnalysis = computed(() =>
  currentResult.value?.analysisText ? marked.parse(currentResult.value.analysisText) : ''
)

// ===== 缓存 =====
const CACHE_KEY = (tab) => `data_analysis_cache_${tab}`
const TASK_KEY  = (tab) => `data_analysis_task_${tab}`

const saveResultCache = (tab, data) => {
  localStorage.setItem(CACHE_KEY(tab), JSON.stringify({ data, savedAt: Date.now() }))
}

const loadResultCache = (tab) => {
  try {
    const raw = localStorage.getItem(CACHE_KEY(tab))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Date.now() - parsed.savedAt > 24 * 60 * 60 * 1000) {
      localStorage.removeItem(CACHE_KEY(tab)); return null
    }
    return parsed.data
  } catch { return null }
}

const saveTaskCache = (tab, taskId, form) => {
  localStorage.setItem(TASK_KEY(tab), JSON.stringify({ taskId, form, savedAt: Date.now() }))
}

const clearTaskCache = (tab) => localStorage.removeItem(TASK_KEY(tab))

// ===== 轮询 =====
let pollTimers = { short: null, monthly: null, yearly: null }

const startPolling = (tab) => {
  stopPolling(tab)
  pollTimers[tab] = setInterval(() => pollStatus(tab), 4000)
  pollStatus(tab)
}

const stopPolling = (tab) => {
  if (pollTimers[tab]) { clearInterval(pollTimers[tab]); pollTimers[tab] = null }
}

const pollStatus = async (tab) => {
  const task = tasks.value[tab]
  if (!task.taskId) return
  try {
    const res = await request.get(
      `/api/shops/${authStore.user.shopId}/analysis/status/${task.taskId}`
    )
    const d = res.data
    task.status = d.status
    task.position = d.position ?? 0

    if (d.status === 'DONE') {
      stopPolling(tab)
      results.value[tab] = d.result
      saveResultCache(tab, d.result)
      clearTaskCache(tab)
      task.taskId = null
      if (activeTab.value === tab) ElMessage.success('分析完成')
    } else if (d.status === 'FAILED') {
      stopPolling(tab)
      clearTaskCache(tab)
      task.taskId = null
      if (activeTab.value === tab) ElMessage.error(d.errorMessage || '分析失败，请重试')
    }
  } catch { /* 网络抖动静默忽略 */ }
}

// ===== 提交 =====
const handleSubmit = async () => {
  submitting.value = true
  const tab = activeTab.value
  try {
    let url, body
    if (tab === 'short') {
      url = `/api/shops/${authStore.user.shopId}/analysis/submit/short`
      body = { date: shortForm.value.date, rangeType: shortForm.value.rangeType, modelType: 'primary' }
    } else if (tab === 'monthly') {
      url = `/api/shops/${authStore.user.shopId}/analysis/submit/monthly`
      body = { yearMonth: monthlyForm.value.yearMonth, rangeType: monthlyForm.value.rangeType, modelType: 'primary' }
    } else {
      url = `/api/shops/${authStore.user.shopId}/analysis/submit/yearly`
      body = { year: Number(yearlyForm.value.year), modelType: 'primary' }
    }

    const res = await request.post(url, body)
    const d = res.data
    tasks.value[tab].taskId = d.taskId
    tasks.value[tab].status = d.status
    tasks.value[tab].position = d.position ?? 0
    saveTaskCache(tab, d.taskId, body)
    startPolling(tab)
  } catch (e) {
    ElMessage.error(e?.message || '提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleCancelPolling = () => {
  const tab = activeTab.value
  stopPolling(tab)
  clearTaskCache(tab)
  tasks.value[tab].taskId = null
  tasks.value[tab].status = null
}

const handleClearResult = () => {
  const tab = activeTab.value
  results.value[tab] = null
  localStorage.removeItem(CACHE_KEY(tab))
}

const onTabChange = () => { /* tab 切换时自动显示对应缓存结果，无需额外操作 */ }

// ===== 初始化：恢复缓存 =====
onMounted(() => {
  const tabs = ['short', 'monthly', 'yearly']
  tabs.forEach(tab => {
    // 恢复结果缓存
    const cached = loadResultCache(tab)
    if (cached) results.value[tab] = cached

    // 恢复任务缓存
    try {
      const raw = localStorage.getItem(TASK_KEY(tab))
      if (raw) {
        const t = JSON.parse(raw)
        tasks.value[tab].taskId = t.taskId
        startPolling(tab)
      }
    } catch { clearTaskCache(tab) }
  })
})

onUnmounted(() => {
  ['short', 'monthly', 'yearly'].forEach(stopPolling)
})
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.875rem;
}
.stat-card-item {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.stat-card-label { font-size: 0.8rem; color: #94a3b8; }
.stat-card-value  { font-size: 1.5rem; font-weight: 700; line-height: 1; }

.range-tabs {
  display: flex;
  gap: 4px;
  background: #f1f5f9;
  border-radius: 0.5rem;
  padding: 3px;
}
.range-tab {
  padding: 0.3rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.8rem;
  font-weight: 500;
  color: #64748b;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.range-tab:hover { color: #0891b2; }
.range-tab-active {
  background: white;
  color: #0891b2;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
}

.analysis-text { font-size: 0.9rem; line-height: 1.8; color: #334155; }
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  font-weight: 600; color: #0f172a;
  margin: 1.2em 0 0.5em; line-height: 1.4;
}
.markdown-body :deep(h3) { font-size: 1rem; }
.markdown-body :deep(h4) { font-size: 0.9rem; color: #0891b2; }
.markdown-body :deep(p)  { margin: 0.5em 0; }
.markdown-body :deep(ul),
.markdown-body :deep(ol) { padding-left: 1.5em; margin: 0.5em 0; }
.markdown-body :deep(li) { margin: 0.25em 0; }
.markdown-body :deep(strong) { color: #0f172a; }
.markdown-body :deep(hr) { border: none; border-top: 1px solid #e2e8f0; margin: 1em 0; }
</style>
