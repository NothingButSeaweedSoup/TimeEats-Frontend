<template>
  <div class="page-container">
    <h1 class="page-title">统计面板</h1>
    <div v-if="loading" class="flex justify-center py-16">
      <el-skeleton :rows="3" animated style="width:100%" />
    </div>
    <div v-else class="stats-grid">
      <el-card v-for="item in statItems" :key="item.label" shadow="never" class="stat-card">
        <div class="stat-icon" :style="{ background: item.color }">
          <span class="stat-icon-text">{{ item.icon }}</span>
        </div>
        <div class="stat-info">
          <p class="stat-value">{{ item.value }}</p>
          <p class="stat-label">{{ item.label }}</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getAdminStats } from '../../api/admin'

const stats = ref({})
const loading = ref(true)

const statItems = computed(() => [
  { label: '店铺数量', value: stats.value.shopCount ?? '-', icon: '店', color: 'linear-gradient(135deg,#0891b2,#06b6d4)' },
  { label: '用户数量', value: stats.value.userCount ?? '-', icon: '人', color: 'linear-gradient(135deg,#8b5cf6,#a78bfa)' },
  { label: '管理员数量', value: stats.value.adminCount ?? '-', icon: '管', color: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
  { label: '日销售记录', value: stats.value.dailySalesCount ?? '-', icon: '销', color: 'linear-gradient(135deg,#10b981,#34d399)' },
  { label: '采购记录', value: stats.value.purchaseCount ?? '-', icon: '采', color: 'linear-gradient(135deg,#ef4444,#f87171)' },
])

onMounted(async () => {
  try {
    const result = await getAdminStats()
    if (result.code === 200) stats.value = result.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
})
</script>

<style scoped>
.page-container { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
.stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
.stat-card :deep(.el-card__body) { display: flex; align-items: center; gap: 1rem; padding: 1.25rem; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-icon-text { color: white; font-size: 1.1rem; font-weight: 700; }
.stat-value { font-size: 1.5rem; font-weight: 700; color: #0f172a; margin: 0; }
.stat-label { font-size: 0.8rem; color: #94a3b8; margin: 0.25rem 0 0; }
</style>
