<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-4">
      <h1 class="page-title" style="margin:0">管理员管理</h1>
      <el-button v-if="adminAuthStore.isSuperAdmin" type="primary" @click="showCreate = true">
        创建管理员
      </el-button>
    </div>
    <el-card shadow="never" class="table-card">
      <el-table :data="admins" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="级别" width="120">
          <template #default="{ row }">
            <el-tag :type="row.adminLevel === 1 ? 'danger' : 'warning'" size="small">
              {{ row.adminLevel === 1 ? '超级管理员' : '普通管理员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建者" width="120">
          <template #default="{ row }">
            {{ row.createdBy ? `管理员#${row.createdBy}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" />
        <el-table-column v-if="adminAuthStore.isSuperAdmin" label="操作" width="80">
          <template #default="{ row }">
            <el-button v-if="row.adminLevel !== 1" size="small" type="danger" link @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="showCreate" title="创建管理员" width="420px">
      <el-form :model="createForm" label-position="top">
        <el-form-item label="手机号">
          <el-input v-model="createForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="createForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="createForm.name" placeholder="请输入姓名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreate = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="handleCreate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { getAdminList, createAdmin, deleteAdmin } from '../../api/admin'
import { useAdminAuthStore } from '../../stores/adminAuth'
import { ElMessage, ElMessageBox } from 'element-plus'

const adminAuthStore = useAdminAuthStore()
const admins = ref([])
const loading = ref(true)
const showCreate = ref(false)
const creating = ref(false)
const createForm = reactive({ phone: '', password: '', name: '' })

const loadAdmins = async () => {
  try {
    const result = await getAdminList()
    if (result.code === 200) admins.value = result.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const handleCreate = async () => {
  if (!createForm.phone || !createForm.password || !createForm.name) {
    ElMessage.warning('请填写完整信息')
    return
  }
  creating.value = true
  try {
    const result = await createAdmin(createForm)
    if (result.code === 200) {
      ElMessage.success('创建成功')
      showCreate.value = false
      createForm.phone = ''
      createForm.password = ''
      createForm.name = ''
      loadAdmins()
    } else {
      ElMessage.error(result.message || '创建失败')
    }
  } catch (e) { ElMessage.error(e.message || '创建失败') }
  finally { creating.value = false }
}

const handleDelete = async (admin) => {
  try {
    await ElMessageBox.confirm(`确定删除管理员 "${admin.name}"？`, '确认删除', { type: 'warning' })
    const result = await deleteAdmin(admin.id)
    if (result.code === 200) {
      ElMessage.success('删除成功')
      loadAdmins()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (e) { if (e !== 'cancel') ElMessage.error(e.message || '删除失败') }
}

onMounted(loadAdmins)
</script>

<style scoped>
.page-container { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
.table-card { border: 1px solid #e2e8f0; border-radius: 0.875rem; }
</style>
