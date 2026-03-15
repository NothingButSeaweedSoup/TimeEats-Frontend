<template>
  <div class="page-container" style="max-width: 1200px">
    <div class="page-header">数据分析</div>

    <!-- 时间范围选择 -->
    <el-card shadow="never" class="mb-4">
      <div class="flex items-center gap-3" style="flex-wrap: nowrap">
        <span class="text-sm text-slate-600 font-medium whitespace-nowrap">时间范围</span>
        <div class="range-tabs">
          <button
            v-for="opt in rangeOptions"
            :key="opt.value"
            :class="['range-tab', selectedRange === opt.value ? 'range-tab-active' : '']"
            @click="selectedRange = opt.value"
          >{{ opt.label }}</button>
        </div>
        <span class="text-sm text-slate-500 whitespace-nowrap">截止日期</span>
        <el-date-picker
          v-model="endDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="选择日期"
          style="width: 145px; flex-shrink: 0"
        />
        <el-button
          type="primary"
          :loading="loading"
          :disabled="!selectedRange"
          style="flex-shrink: 0"
          @click="handleAnalyze"
        >
          <el-icon class="mr-1"><DataAnalysis /></el-icon>
          开始分析
        </el-button>
      </div>
    </el-card>

    <!-- AI 加载中 -->
    <AiLoading v-if="loading" title="AI 正在分析经营数据" subtitle="通常需要 15～40 秒，请耐心等待" />

    <!-- 分析结果 -->
    <template v-if="result">
      <!-- 统计数字 -->
      <div class="stats-grid mb-4">
        <div class="stat-card-item">
          <span class="stat-card-label">总收入</span>
          <span class="stat-card-value" style="color:#0891b2">¥{{ fmt(result.totalIncome) }}</span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">总支出</span>
          <span class="stat-card-value" style="color:#ea580c">¥{{ fmt(result.totalExpenditure) }}</span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">净利润</span>
          <span class="stat-card-value" :style="{ color: result.totalProfit >= 0 ? '#16a34a' : '#ef4444' }">
            ¥{{ fmt(result.totalProfit) }}
          </span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">净利润率</span>
          <span class="stat-card-value" :style="{ color: result.profitRate >= 0 ? '#0891b2' : '#ef4444' }">
            {{ result.profitRate != null ? result.profitRate.toFixed(1) + '%' : '-' }}
          </span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">日均收入</span>
          <span class="stat-card-value" style="color:#7c3aed">¥{{ fmt(result.averageDailyIncome) }}</span>
        </div>
        <div class="stat-card-item">
          <span class="stat-card-label">统计天数</span>
          <span class="stat-card-value" style="color:#475569">{{ result.dataSummary?.dayCount ?? '-' }} 天</span>
        </div>
      </div>

      <!-- 数据摘要 -->
      <el-card shadow="never" class="mb-4">
        <div class="flex items-center gap-6 text-sm text-slate-500">
          <span>分析区间：<b class="text-slate-700">{{ result.startDate }}</b> 至 <b class="text-slate-700">{{ result.endDate }}</b></span>
          <span>销售记录：<b class="text-slate-700">{{ result.dataSummary?.salesRecordCount ?? '-' }}</b> 条</span>
          <span>进货记录：<b class="text-slate-700">{{ result.dataSummary?.purchaseRecordCount ?? '-' }}</b> 条</span>
        </div>
      </el-card>

      <!-- AI 分析报告 -->
      <el-card shadow="never">
        <template #header>
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4" style="color:#0891b2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span class="text-sm font-semibold text-slate-700">AI 分析报告</span>
          </div>
        </template>
        <div class="analysis-text markdown-body" v-html="renderedAnalysis"></div>
      </el-card>
    </template>

    <!-- 空状态 -->
    <el-card v-else-if="!loading && !result" shadow="never">
      <el-empty description="选择时间范围后点击「开始分析」" :image-size="80" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { DataAnalysis } from '@element-plus/icons-vue'
import { marked } from 'marked'
import { useAuthStore } from '../../stores/auth'
import request from '../../utils/request'
import AiLoading from '../../components/common/AiLoading.vue'

const authStore = useAuthStore()
const loading = ref(false)
const result = ref(null)
const selectedRange = ref('7d')
const endDate = ref(new Date().toISOString().slice(0, 10))

const rangeOptions = [
  { label: '近3天',  value: '3d'  },
  { label: '近7天',  value: '7d'  },
  { label: '近14天', value: '14d' },
  { label: '近1月',  value: '1m'  },
  { label: '近3月',  value: '3m'  },
  { label: '近6月',  value: '6m'  },
  { label: '近1年',  value: '1y'  },
]

const fmt = (v) => v != null ? Number(v).toFixed(2) : '-'

const renderedAnalysis = computed(() =>
  result.value?.analysisText ? marked.parse(result.value.analysisText) : ''
)

// ===== 本地缓存（localStorage，有效期 24 小时）=====
const CACHE_KEY = 'data_analysis_cache'

const saveCache = (rangeType, endDateVal, data) => {
  const payload = JSON.stringify({ rangeType, endDate: endDateVal, data, savedAt: Date.now() })
  localStorage.setItem(CACHE_KEY, payload)
}

const loadCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    // 超过 24 小时则丢弃
    if (Date.now() - parsed.savedAt > 24 * 60 * 60 * 1000) {
      localStorage.removeItem(CACHE_KEY)
      return null
    }
    return parsed
  } catch { return null }
}

// 进页面时恢复缓存
const cached = loadCache()
if (cached?.data) {
  result.value = cached.data
  selectedRange.value = cached.rangeType || '7d'
  if (cached.endDate) endDate.value = cached.endDate
}

const handleAnalyze = async () => {
  loading.value = true
  result.value = null
  try {
    const res = await request({
      url: `/api/shops/${authStore.user.shopId}/analysis/by-range`,
      method: 'post',
      timeout: 120000,  // AI 分析耗时较长，给 2 分钟
      data: { rangeType: selectedRange.value, endDate: endDate.value }
    })
    // request 拦截器成功时直接返回 { code, message, data }
    result.value = res.data
    saveCache(selectedRange.value, endDate.value, res.data)
  } catch (e) {
    ElMessage.error(e?.message || '请求失败，请稍后重试')
  } finally {
    loading.value = false
  }
}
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

.stat-card-label {
  font-size: 0.8rem;
  color: #94a3b8;
}

.stat-card-value {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1;
}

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

.analysis-text {
  font-size: 0.9rem;
  line-height: 1.8;
  color: #334155;
}

/* markdown 渲染样式 */
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  font-weight: 600;
  color: #0f172a;
  margin: 1.2em 0 0.5em;
  line-height: 1.4;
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
