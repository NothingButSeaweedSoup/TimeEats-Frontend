<template>
  <div class="page-container">
    <div class="page-header">
      <span>货物供应管理</span>
    </div>

    <!-- 搜索栏 -->
    <el-card class="mb-4" shadow="never">
      <div class="filter-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索货物名称..."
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
        <el-button type="primary" @click="openAddDialog">
          <el-icon class="mr-1"><Plus /></el-icon>添加货物
        </el-button>
      </div>
    </el-card>

    <!-- 货物表格 -->
    <el-card shadow="never">
      <el-table
        :data="goods"
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
      >
        <el-table-column prop="name" label="货物名称" />
        <el-table-column label="供应商">
          <template #default="{ row }">{{ getSupplierName(row.supplierId) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openEditDialog(row)">修改</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加货物对话框 -->
    <el-dialog v-model="showAddDialog" title="添加货物" width="480px" :close-on-click-modal="false">
      <el-form :model="addForm" label-width="80px" label-position="left">
        <el-form-item label="供应商">
          <el-select v-model="addForm.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="货物名称">
          <el-input v-model="addForm.name" placeholder="请输入货物名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>

    <!-- 修改货物对话框 -->
    <el-dialog v-model="showEditDialog" title="修改货物" width="480px" :close-on-click-modal="false">
      <el-form :model="editForm" label-width="80px" label-position="left">
        <el-form-item label="供应商">
          <el-select v-model="editForm.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="货物名称">
          <el-input v-model="editForm.name" placeholder="请输入货物名称" />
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
import { getGoods, createGood, updateGood, deleteGood, searchGoods } from '../../api/goods'
import { getSuppliers } from '../../api/supplier'

const authStore = useAuthStore()
const goods = ref([])
const suppliers = ref([])
const loading = ref(false)
const searchKeyword = ref('')
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const addForm = ref({ supplierId: '', name: '' })
const editForm = ref({ id: null, supplierId: '', name: '' })

const getSupplierName = (supplierId) => {
  const s = suppliers.value.find(s => s.id === supplierId)
  return s ? s.name : '-'
}

const loadSuppliers = async () => {
  try {
    const result = await getSuppliers(authStore.user.shopId)
    if (result.code === 200) suppliers.value = result.data
  } catch {}
}

const loadGoods = async () => {
  loading.value = true
  try {
    const result = await getGoods(authStore.user.shopId)
    if (result.code === 200) goods.value = result.data
    else ElMessage.error(result.message || '加载失败')
  } catch { ElMessage.error('加载失败') }
  finally { loading.value = false }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) { loadGoods(); return }
  loading.value = true
  try {
    const result = await searchGoods(authStore.user.shopId, searchKeyword.value.trim())
    if (result.code === 200) goods.value = result.data
    else ElMessage.error(result.message || '搜索失败')
  } catch { ElMessage.error('搜索失败') }
  finally { loading.value = false }
}

const clearSearch = () => { searchKeyword.value = ''; loadGoods() }

const openAddDialog = async () => {
  if (suppliers.value.length === 0) await loadSuppliers()
  if (suppliers.value.length === 0) { ElMessage.warning('请先添加供应商'); return }
  addForm.value = { supplierId: '', name: '' }
  showAddDialog.value = true
}

const handleAdd = async () => {
  if (!addForm.value.supplierId) { ElMessage.warning('请选择供应商'); return }
  if (!addForm.value.name.trim()) { ElMessage.warning('请输入货物名称'); return }
  try {
    const result = await createGood(authStore.user.shopId, {
      supplierId: addForm.value.supplierId,
      name: addForm.value.name.trim()
    })
    if (result.code === 200) {
      ElMessage.success('添加成功')
      showAddDialog.value = false
      loadGoods()
    } else ElMessage.error(result.message || '添加失败')
  } catch { ElMessage.error('添加失败') }
}

const openEditDialog = async (good) => {
  if (suppliers.value.length === 0) await loadSuppliers()
  editForm.value = { id: good.id, supplierId: good.supplierId, name: good.name }
  showEditDialog.value = true
}

const handleUpdate = async () => {
  if (!editForm.value.supplierId) { ElMessage.warning('请选择供应商'); return }
  if (!editForm.value.name.trim()) { ElMessage.warning('请输入货物名称'); return }
  try {
    const result = await updateGood(authStore.user.shopId, editForm.value.id, {
      supplierId: editForm.value.supplierId,
      name: editForm.value.name.trim()
    })
    if (result.code === 200) {
      ElMessage.success('修改成功')
      showEditDialog.value = false
      loadGoods()
    } else ElMessage.error(result.message || '修改失败')
  } catch { ElMessage.error('修改失败') }
}

const handleDelete = async (good) => {
  try {
    await ElMessageBox.confirm(`确定要删除货物"${good.name}"吗？`, '确认删除', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const result = await deleteGood(authStore.user.shopId, good.id)
    if (result.code === 200) { ElMessage.success('删除成功'); loadGoods() }
    else ElMessage.error(result.message || '删除失败')
  } catch (e) { if (e !== 'cancel') ElMessage.error('删除失败') }
}

onMounted(() => { loadSuppliers(); loadGoods() })
</script>

<style scoped>
.filter-bar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
@media (max-width: 640px) {
  .filter-bar :deep(.el-input) { max-width: 100% !important; }
}
</style>
