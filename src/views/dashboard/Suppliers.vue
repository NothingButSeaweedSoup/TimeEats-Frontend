<template>
  <div class="page-container">
    <div class="page-header">
      <span>供应商管理</span>
    </div>

    <!-- 搜索栏 -->
    <el-card class="mb-4" shadow="never">
      <div class="filter-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索供应商名称..."
          clearable
          @keyup.enter="handleSearch"
          @clear="clearSearch"
          style="max-width: 320px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <div class="flex-1" />
        <el-button v-if="authStore.isOwner" type="primary" @click="showAddDialog = true">
          <el-icon class="mr-1"><Plus /></el-icon>添加供应商
        </el-button>
      </div>
    </el-card>

    <!-- 供应商表格 -->
    <el-card shadow="never">
      <el-table
        :data="suppliers"
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
      >
        <el-table-column prop="name" label="供应商名称" />
        <el-table-column label="联系电话">
          <template #default="{ row }">{{ row.phone || '-' }}</template>
        </el-table-column>
        <el-table-column v-if="authStore.isOwner" label="操作" width="180">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openEditDialog(row)">修改</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加供应商对话框 -->
    <el-dialog v-model="showAddDialog" title="添加供应商" width="480px" :close-on-click-modal="false">
      <el-form :model="addForm" label-width="100px" label-position="left">
        <el-form-item label="供应商名称">
          <el-input v-model="addForm.name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="addForm.phone" placeholder="请输入联系电话（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>

    <!-- 修改供应商对话框 -->
    <el-dialog v-model="showEditDialog" title="修改供应商" width="480px" :close-on-click-modal="false">
      <el-form :model="editForm" label-width="100px" label-position="left">
        <el-form-item label="供应商名称">
          <el-input v-model="editForm.name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="editForm.phone" placeholder="请输入联系电话（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpdate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier, searchSuppliers } from '../../api/supplier'

const authStore = useAuthStore()
const suppliers = ref([])
const loading = ref(false)
const searchKeyword = ref('')
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const addForm = ref({ name: '', phone: '' })
const editForm = ref({ id: null, name: '', phone: '' })

const loadSuppliers = async () => {
  loading.value = true
  try {
    const result = await getSuppliers(authStore.user.shopId)
    if (result.code === 200) suppliers.value = result.data
    else ElMessage.error(result.message || '加载失败')
  } catch { ElMessage.error('加载失败') }
  finally { loading.value = false }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) { loadSuppliers(); return }
  loading.value = true
  try {
    const result = await searchSuppliers(authStore.user.shopId, searchKeyword.value.trim())
    if (result.code === 200) suppliers.value = result.data
    else ElMessage.error(result.message || '搜索失败')
  } catch { ElMessage.error('搜索失败') }
  finally { loading.value = false }
}

const clearSearch = () => { searchKeyword.value = ''; loadSuppliers() }

const handleAdd = async () => {
  if (!addForm.value.name.trim()) { ElMessage.warning('请输入供应商名称'); return }
  if (addForm.value.phone && !/^1\d{10}$/.test(addForm.value.phone)) {
    ElMessage.warning('请输入正确的手机号码'); return
  }
  try {
    const result = await createSupplier(authStore.user.shopId, {
      name: addForm.value.name.trim(),
      phone: addForm.value.phone.trim() || undefined
    })
    if (result.code === 200) {
      ElMessage.success('添加成功')
      showAddDialog.value = false
      addForm.value = { name: '', phone: '' }
      loadSuppliers()
    } else ElMessage.error(result.message || '添加失败')
  } catch { ElMessage.error('添加失败') }
}

const openEditDialog = (supplier) => {
  editForm.value = { id: supplier.id, name: supplier.name, phone: supplier.phone || '' }
  showEditDialog.value = true
}

const handleUpdate = async () => {
  if (!editForm.value.name.trim()) { ElMessage.warning('请输入供应商名称'); return }
  if (editForm.value.phone && !/^1\d{10}$/.test(editForm.value.phone)) {
    ElMessage.warning('请输入正确的手机号码'); return
  }
  try {
    const result = await updateSupplier(authStore.user.shopId, editForm.value.id, {
      name: editForm.value.name.trim(),
      phone: editForm.value.phone.trim() || undefined
    })
    if (result.code === 200) {
      ElMessage.success('修改成功')
      showEditDialog.value = false
      loadSuppliers()
    } else ElMessage.error(result.message || '修改失败')
  } catch { ElMessage.error('修改失败') }
}

const handleDelete = async (supplier) => {
  try {
    await ElMessageBox.confirm(`确定要删除供应商"${supplier.name}"吗？`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const result = await deleteSupplier(authStore.user.shopId, supplier.id)
    if (result.code === 200) { ElMessage.success('删除成功'); loadSuppliers() }
    else ElMessage.error(result.message || '删除失败')
  } catch (e) { if (e !== 'cancel') ElMessage.error('删除失败') }
}

onMounted(loadSuppliers)
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
@media (max-width: 640px) {
  .filter-bar :deep(.el-input) { max-width: 100% !important; }
}
</style>
