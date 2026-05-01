<template>
  <div class="page-container">
    <h1 class="page-title">商铺员工管理</h1>
    <p class="page-sub">查看和管理您的商铺员工</p>

    <el-card shadow="never" class="main-card">
      <div v-if="loading" class="py-8">
        <el-skeleton :rows="4" animated />
      </div>

      <template v-else>
        <div class="list-header">
          <span class="list-title">员工列表</span>
          <el-tag type="info" size="small">共 {{ employees.length }} 人</el-tag>
        </div>

        <el-empty v-if="employees.length === 0" description="暂无员工" />

        <div v-else class="employee-list">
          <div v-for="emp in employees" :key="emp.id" class="employee-item">
            <div class="emp-avatar" :style="{ background: emp.isOwner ? 'linear-gradient(135deg,#f59e0b,#ea580c)' : 'linear-gradient(135deg,#0891b2,#06b6d4)' }">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div class="emp-info">
              <div class="emp-name-row">
                <span class="emp-name">{{ emp.name }}</span>
                <el-tag v-if="emp.isOwner" type="warning" size="small">店主</el-tag>
              </div>
              <p class="emp-role">{{ emp.role }}</p>
              <p class="emp-phone">{{ emp.phone }}</p>
            </div>
            <div class="emp-action">
              <el-button v-if="!emp.isOwner" type="danger" plain size="small" :loading="removingId === emp.id" @click="handleRemove(emp)">
                移除员工
              </el-button>
              <span v-else class="text-slate-400 text-sm">店主不可移除</span>
            </div>
          </div>
        </div>
      </template>
    </el-card>

    <el-alert type="info" :closable="false" show-icon style="margin-top:1.25rem;border-radius:0.75rem">
      <template #title>温馨提示</template>
      移除员工后，该员工将失去对本商铺的访问权限。员工可通过商铺ID和联系电话重新加入。
    </el-alert>

    <!-- 确认对话框 -->
    <el-dialog v-model="showConfirm" title="确认移除员工" width="400px" :close-on-click-modal="false">
      <p>确定要移除员工 <strong>{{ selectedEmp?.name }}</strong> 吗？该操作将使其失去对本商铺的访问权限。</p>
      <template #footer>
        <el-button @click="showConfirm = false">取消</el-button>
        <el-button type="danger" @click="confirmRemove">确认移除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { ElMessage } from 'element-plus'
import request from '../../utils/request'

const router = useRouter()
const authStore = useAuthStore()
const employees = ref([])
const loading = ref(false)
const removingId = ref(null)
const showConfirm = ref(false)
const selectedEmp = ref(null)

const loadEmployees = async () => {
  loading.value = true
  try {
    const result = await request({ url: `/api/shops/${authStore.user.shopId}/employees`, method: 'get' })
    if (result.code === 200) employees.value = result.data || []
    else ElMessage.error('加载员工列表失败')
  } catch (e) { ElMessage.error('加载失败') } finally { loading.value = false }
}

const handleRemove = (emp) => { selectedEmp.value = emp; showConfirm.value = true }

const confirmRemove = async () => {
  showConfirm.value = false
  removingId.value = selectedEmp.value.id
  try {
    const result = await request({ url: `/api/users/${selectedEmp.value.id}/remove-shop`, method: 'put' })
    if (result.code === 200) { ElMessage.success('员工已成功移除'); await loadEmployees() }
    else ElMessage.error(result.message || '移除失败')
  } catch (e) { ElMessage.error('移除失败') } finally { removingId.value = null; selectedEmp.value = null }
}

onMounted(() => {
  if (!authStore.isOwner) { ElMessage.error('只有店主可以管理员工'); router.push('/dashboard'); return }
  loadEmployees()
})
</script>

<style scoped>
.page-container { padding: 2rem; max-width: 860px; margin: 0 auto; }
.page-title { font-size: 1.25rem; font-weight: 600; color: #0f172a; margin-bottom: 0.25rem; }
.page-sub { font-size: 0.875rem; color: #94a3b8; margin-bottom: 1.5rem; }
.main-card { border: 1px solid #e2e8f0 !important; border-radius: 0.875rem !important; }
.list-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.25rem; }
.list-title { font-size: 1rem; font-weight: 600; color: #1e293b; }
.employee-list { display: flex; flex-direction: column; gap: 0.75rem; }
.employee-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; transition: all 0.15s; }
.employee-item:hover { border-color: #a5f3fc; background: #f0f9ff; }
.emp-avatar { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.emp-info { flex: 1; min-width: 0; }
.emp-name-row { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.2rem; }
.emp-name { font-weight: 600; color: #1e293b; }
.emp-role { font-size: 0.85rem; color: #64748b; margin: 0; }
.emp-phone { font-size: 0.8rem; color: #94a3b8; margin: 0.1rem 0 0; }
.emp-action { flex-shrink: 0; }
@media (max-width: 640px) {
  .page-container { padding: 0.75rem; }
  .page-title { font-size: 1.1rem; }
  .employee-item { flex-wrap: wrap; gap: 0.5rem; }
  .emp-action { width: 100%; }
}
</style>
