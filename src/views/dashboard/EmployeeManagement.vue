<template>
  <div class="p-6 overflow-auto">
    <div class="max-w-6xl mx-auto">
      <!-- 页面标题 -->
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-slate-800">商铺员工管理</h1>
        <p class="text-slate-600 mt-2">查看和管理您的商铺员工</p>
      </div>

      <!-- 员工列表卡片 -->
      <div class="bg-white rounded-2xl shadow-lg border border-slate-200">
        <!-- 加载状态 -->
        <div v-if="loading" class="p-12 text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p class="text-slate-600">加载中...</p>
        </div>

        <!-- 员工列表 -->
        <div v-else-if="employees.length > 0" class="p-6">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-xl font-semibold text-slate-800">
              员工列表 <span class="text-sm text-slate-500 font-normal">(共 {{ employees.length }} 人)</span>
            </h2>
          </div>

          <div class="space-y-3">
            <div
              v-for="employee in employees"
              :key="employee.id"
              class="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-cyan-300 hover:bg-cyan-50/50 transition-all duration-200"
            >
              <div class="flex items-center space-x-4">
                <!-- 头像 -->
                <div class="w-12 h-12 rounded-full flex items-center justify-center"
                     :class="employee.isOwner ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-cyan-500 to-teal-600'">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>

                <!-- 员工信息 -->
                <div>
                  <div class="flex items-center space-x-2">
                    <p class="font-semibold text-slate-800">{{ employee.name }}</p>
                    <span v-if="employee.isOwner" class="px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-800 rounded">
                      店主
                    </span>
                  </div>
                  <p class="text-sm text-slate-600">{{ employee.role }}</p>
                  <p class="text-xs text-slate-500 mt-1">手机号：{{ employee.phone }}</p>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div>
                <button
                  v-if="!employee.isOwner"
                  @click="handleRemoveEmployee(employee)"
                  class="px-4 py-2 text-sm font-medium text-red-600 hover:text-white hover:bg-red-600 border border-red-600 rounded-lg transition-all duration-200"
                  :disabled="removingId === employee.id"
                >
                  {{ removingId === employee.id ? '移除中...' : '移除员工' }}
                </button>
                <span v-else class="text-sm text-slate-400">
                  店主不可移除
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="p-12 text-center">
          <svg class="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p class="text-slate-600">暂无员工</p>
        </div>
      </div>

      <!-- 提示信息 -->
      <div class="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div class="flex items-start space-x-3">
          <svg class="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
          <div class="flex-1">
            <p class="text-sm font-medium text-blue-800">温馨提示</p>
            <p class="text-sm text-blue-700 mt-1">
              移除员工后，该员工将失去对本商铺的访问权限。员工可以通过商铺ID和联系电话重新加入。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast消息 -->
    <Toast
      :show="toast.show"
      :message="toast.message"
      :type="toast.type"
      @close="toast.show = false"
    />

    <!-- 确认对话框 -->
    <div v-if="showConfirmDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showConfirmDialog = false">
      <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4">
        <h3 class="text-xl font-bold text-slate-800 mb-2">确认移除员工</h3>
        <p class="text-slate-600 mb-6">
          您确定要移除员工 <span class="font-semibold text-slate-800">{{ selectedEmployee?.name }}</span> 吗？
          该操作将使其失去对本商铺的访问权限。
        </p>
        <div class="flex space-x-3">
          <button
            @click="showConfirmDialog = false"
            class="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors"
          >
            取消
          </button>
          <button
            @click="confirmRemove"
            class="flex-1 px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors"
          >
            确认移除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import Toast from '../../components/common/Toast.vue'
import request from '../../utils/request'

const router = useRouter()
const authStore = useAuthStore()

const employees = ref([])
const loading = ref(false)
const removingId = ref(null)
const showConfirmDialog = ref(false)
const selectedEmployee = ref(null)

const toast = reactive({
  show: false,
  message: '',
  type: 'info'
})

// 显示Toast消息
const showToast = (message, type = 'info') => {
  toast.message = message
  toast.type = type
  toast.show = true
}

// 加载员工列表
const loadEmployees = async () => {
  if (!authStore.user?.shopId) {
    showToast('未找到店铺信息', 'error')
    return
  }

  loading.value = true

  try {
    const result = await request({
      url: `/api/shops/${authStore.user.shopId}/employees`,
      method: 'get'
    })

    if (result.code === 200) {
      employees.value = result.data || []
    } else {
      showToast('加载员工列表失败', 'error')
    }
  } catch (error) {
    console.error('加载员工列表失败:', error)
    showToast('加载员工列表失败', 'error')
  } finally {
    loading.value = false
  }
}

// 处理移除员工
const handleRemoveEmployee = (employee) => {
  selectedEmployee.value = employee
  showConfirmDialog.value = true
}

// 确认移除
const confirmRemove = async () => {
  if (!selectedEmployee.value) return

  showConfirmDialog.value = false
  removingId.value = selectedEmployee.value.id

  try {
    // 调用API移除员工（将员工的shopId设置为null）
    const result = await request({
      url: `/api/users/${selectedEmployee.value.id}/remove-shop`,
      method: 'put'
    })

    if (result.code === 200) {
      showToast('员工已成功移除', 'success')
      // 重新加载员工列表
      await loadEmployees()
    } else {
      showToast(result.message || '移除失败', 'error')
    }
  } catch (error) {
    console.error('移除员工失败:', error)
    showToast(error.message || '移除失败，请稍后重试', 'error')
  } finally {
    removingId.value = null
    selectedEmployee.value = null
  }
}

onMounted(() => {
  // 检查是否为店主
  if (!authStore.isOwner) {
    showToast('只有店主可以管理员工', 'error')
    router.push('/dashboard')
    return
  }

  loadEmployees()
})
</script>
