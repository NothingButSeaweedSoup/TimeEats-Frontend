<template>
  <div class="p-8">
    <div class="max-w-7xl mx-auto">
      <h1 class="text-2xl font-semibold text-slate-800 mb-6">供应商管理</h1>

      <!-- 搜索栏和添加按钮 -->
      <div class="bg-white rounded-lg shadow-sm p-4 mb-4 border border-slate-200">
        <div class="flex items-center space-x-4">
          <div class="flex-1 flex items-center space-x-2">
            <input
              v-model="searchKeyword"
              @keyup.enter="handleSearch"
              type="text"
              placeholder="搜索供应商名称..."
              class="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
            <button
              @click="handleSearch"
              class="px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors font-medium"
            >
              搜索
            </button>
            <button
              v-if="searchKeyword"
              @click="clearSearch"
              class="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
            >
              清除
            </button>
          </div>
          <button
            v-if="authStore.isOwner"
            @click="showAddDialog = true"
            class="px-6 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            添加供应商
          </button>
        </div>
      </div>

      <!-- 供应商列表 -->
      <div class="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-50 border-b border-slate-200">
            <tr>
              <th class="px-6 py-3 text-center text-sm font-semibold text-slate-700">供应商名称</th>
              <th class="px-6 py-3 text-center text-sm font-semibold text-slate-700">联系电话</th>
              <th v-if="authStore.isOwner" class="px-6 py-3 text-center text-sm font-semibold text-slate-700">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr v-if="loading">
              <td :colspan="authStore.isOwner ? 3 : 2" class="px-6 py-8 text-center text-slate-500">
                加载中...
              </td>
            </tr>
            <tr v-else-if="suppliers.length === 0">
              <td :colspan="authStore.isOwner ? 3 : 2" class="px-6 py-8 text-center text-slate-500">
                暂无供应商数据
              </td>
            </tr>
            <tr v-else v-for="supplier in suppliers" :key="supplier.id" class="hover:bg-slate-50 transition-colors">
              <td class="px-6 py-4 text-center text-slate-800">{{ supplier.name }}</td>
              <td class="px-6 py-4 text-center text-slate-600">{{ supplier.phone || '-' }}</td>
              <td v-if="authStore.isOwner" class="px-6 py-4 text-center space-x-2">
                <button
                  @click="openEditDialog(supplier)"
                  class="px-4 py-2 text-sm bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors font-medium"
                >
                  修改
                </button>
                <button
                  @click="handleDelete(supplier)"
                  class="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 添加供应商对话框 -->
    <div v-if="showAddDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showAddDialog = false">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <h2 class="text-xl font-semibold text-slate-800 mb-4">添加供应商</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">供应商名称</label>
            <input
              v-model="addForm.name"
              type="text"
              placeholder="请输入供应商名称"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">联系电话（可选）</label>
            <input
              v-model="addForm.phone"
              type="text"
              placeholder="请输入联系电话"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
        <div class="flex justify-end space-x-3 mt-6">
          <button
            @click="showAddDialog = false"
            class="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
          >
            取消
          </button>
          <button
            @click="handleAdd"
            class="px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            确定
          </button>
        </div>
      </div>
    </div>

    <!-- 修改供应商对话框 -->
    <div v-if="showEditDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showEditDialog = false">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <h2 class="text-xl font-semibold text-slate-800 mb-4">修改供应商</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">供应商名称</label>
            <input
              v-model="editForm.name"
              type="text"
              placeholder="请输入供应商名称"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">联系电话（可选）</label>
            <input
              v-model="editForm.phone"
              type="text"
              placeholder="请输入联系电话"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
        <div class="flex justify-end space-x-3 mt-6">
          <button
            @click="showEditDialog = false"
            class="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
          >
            取消
          </button>
          <button
            @click="handleUpdate"
            class="px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            确定
          </button>
        </div>
      </div>
    </div>

    <!-- Toast 消息提示 -->
    <Toast ref="toastRef" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier, searchSuppliers } from '../../api/supplier'
import Toast from '../../components/common/Toast.vue'

const authStore = useAuthStore()
const toastRef = ref(null)

const suppliers = ref([])
const loading = ref(false)
const searchKeyword = ref('')

// 添加对话框
const showAddDialog = ref(false)
const addForm = ref({
  name: '',
  phone: ''
})

// 修改对话框
const showEditDialog = ref(false)
const editForm = ref({
  id: null,
  name: '',
  phone: ''
})

// 加载供应商列表
const loadSuppliers = async () => {
  loading.value = true
  try {
    const result = await getSuppliers(authStore.user.shopId)
    if (result.code === 200) {
      suppliers.value = result.data
    } else {
      toastRef.value?.show(result.message || '加载失败', 'error')
    }
  } catch (error) {
    console.error('加载供应商列表失败:', error)
    toastRef.value?.show('加载失败', 'error')
  } finally {
    loading.value = false
  }
}

// 搜索供应商
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    loadSuppliers()
    return
  }

  loading.value = true
  try {
    const result = await searchSuppliers(authStore.user.shopId, searchKeyword.value.trim())
    if (result.code === 200) {
      suppliers.value = result.data
    } else {
      toastRef.value?.show(result.message || '搜索失败', 'error')
    }
  } catch (error) {
    console.error('搜索供应商失败:', error)
    toastRef.value?.show('搜索失败', 'error')
  } finally {
    loading.value = false
  }
}

// 清除搜索
const clearSearch = () => {
  searchKeyword.value = ''
  loadSuppliers()
}

// 添加供应商
const handleAdd = async () => {
  if (!addForm.value.name.trim()) {
    toastRef.value?.show('请输入供应商名称', 'error')
    return
  }

  // 验证电话号码（如果填写了）
  if (addForm.value.phone && !/^1\d{10}$/.test(addForm.value.phone)) {
    toastRef.value?.show('请输入正确的手机号码', 'error')
    return
  }

  try {
    const data = {
      name: addForm.value.name.trim(),
      phone: addForm.value.phone.trim() || undefined
    }
    const result = await createSupplier(authStore.user.shopId, data)
    if (result.code === 200) {
      toastRef.value?.show('添加成功', 'success')
      showAddDialog.value = false
      addForm.value = { name: '', phone: '' }
      loadSuppliers()
    } else {
      toastRef.value?.show(result.message || '添加失败', 'error')
    }
  } catch (error) {
    console.error('添加供应商失败:', error)
    toastRef.value?.show('添加失败', 'error')
  }
}

// 打开修改对话框
const openEditDialog = (supplier) => {
  editForm.value = {
    id: supplier.id,
    name: supplier.name,
    phone: supplier.phone || ''
  }
  showEditDialog.value = true
}

// 修改供应商
const handleUpdate = async () => {
  if (!editForm.value.name.trim()) {
    toastRef.value?.show('请输入供应商名称', 'error')
    return
  }

  // 验证电话号码（如果填写了）
  if (editForm.value.phone && !/^1\d{10}$/.test(editForm.value.phone)) {
    toastRef.value?.show('请输入正确的手机号码', 'error')
    return
  }

  try {
    const data = {
      name: editForm.value.name.trim(),
      phone: editForm.value.phone.trim() || undefined
    }
    const result = await updateSupplier(authStore.user.shopId, editForm.value.id, data)
    if (result.code === 200) {
      toastRef.value?.show('修改成功', 'success')
      showEditDialog.value = false
      loadSuppliers()
    } else {
      toastRef.value?.show(result.message || '修改失败', 'error')
    }
  } catch (error) {
    console.error('修改供应商失败:', error)
    toastRef.value?.show('修改失败', 'error')
  }
}

// 删除供应商
const handleDelete = async (supplier) => {
  if (!confirm(`确定要删除供应商"${supplier.name}"吗？`)) {
    return
  }

  try {
    const result = await deleteSupplier(authStore.user.shopId, supplier.id)
    if (result.code === 200) {
      toastRef.value?.show('删除成功', 'success')
      loadSuppliers()
    } else {
      toastRef.value?.show(result.message || '删除失败', 'error')
    }
  } catch (error) {
    console.error('删除供应商失败:', error)
    toastRef.value?.show('删除失败', 'error')
  }
}

onMounted(() => {
  loadSuppliers()
})
</script>
