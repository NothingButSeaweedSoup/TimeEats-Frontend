<template>
  <div class="page-container" style="max-width: 1200px">
    <div class="page-header">知识库管理</div>

    <!-- 上传区域 -->
    <el-card shadow="never" class="mb-4">
      <template #header>
        <span class="text-base font-semibold">上传文档</span>
      </template>
      <el-form :model="uploadForm" label-width="80px" @submit.prevent>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称" required>
              <el-input v-model="uploadForm.name" placeholder="请输入知识库名称" maxlength="100" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述">
              <el-input v-model="uploadForm.description" placeholder="可选，简要描述文档内容" maxlength="200" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="文件">
          <div class="w-full">
            <el-upload
              ref="uploadRef"
              v-model:file-list="fileList"
              :auto-upload="false"
              :limit="1"
              :accept="acceptFormats"
              :on-exceed="handleExceed"
              :on-change="handleFileChange"
              :on-remove="handleFileRemove"
              drag
            >
              <el-icon class="el-icon--upload text-3xl mb-2 text-slate-400"><UploadFilled /></el-icon>
              <div class="text-sm text-slate-600">
                将文件拖到此处，或<em class="text-blue-500 not-italic">点击上传</em>
              </div>
              <template #tip>
                <div class="text-xs text-slate-400 mt-1">
                  支持 PDF、DOC、DOCX、TXT、MD 格式，单个文件不超过 10MB
                </div>
              </template>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="consentChecked">
            我已知晓并同意：上传的知识库内容将被本店铺其他成员检索和使用
          </el-checkbox>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleUpload" :loading="uploading" :disabled="!canUpload">
            <el-icon class="mr-1"><Upload /></el-icon>上传并处理
          </el-button>
          <el-button @click="resetUpload" :disabled="uploading">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 搜索区域 -->
    <el-card shadow="never" class="mb-4">
      <el-input
        v-model="searchQuery"
        placeholder="输入关键词搜索知识库内容..."
        clearable
        @keyup.enter="handleSearch"
        @clear="searchResults = []"
      >
        <template #append>
          <el-button @click="handleSearch" :loading="searching">
            <el-icon><Search /></el-icon>搜索
          </el-button>
        </template>
      </el-input>
      <div v-if="searchResults.length > 0" class="mt-3">
        <div class="text-sm text-slate-500 mb-2">搜索结果（{{ searchResults.length }} 条匹配片段）</div>
        <div v-for="(item, idx) in searchResults" :key="idx" class="search-result-item">
          {{ item }}
        </div>
      </div>
      <el-empty v-if="searchQuery && !searching && searchResults.length === 0" description="未找到相关内容" :image-size="60" />
    </el-card>

    <!-- 知识库列表 -->
    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="text-base font-semibold">文档列表</span>
          <el-button size="small" @click="loadList" :loading="loading">
            <el-icon><Refresh /></el-icon>刷新
          </el-button>
        </div>
      </template>
      <el-table
        :data="kbList"
        v-loading="loading"
        stripe
        style="width: 100%"
        :header-cell-style="{ textAlign: 'center', background: '#f8fafc', color: '#475569', fontWeight: '600' }"
        :cell-style="{ textAlign: 'center' }"
      >
        <el-table-column prop="name" label="名称" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="font-medium">{{ row.name }}</span>
            <div v-if="row.description" class="text-xs text-slate-400">{{ row.description }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="fileName" label="文件名" min-width="160" show-overflow-tooltip />
        <el-table-column label="类型" width="80">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.fileType?.toUpperCase() }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="大小" width="100">
          <template #default="{ row }">{{ formatFileSize(row.fileSize) }}</template>
        </el-table-column>
        <el-table-column label="片段数" width="80">
          <template #default="{ row }">{{ row.chunkCount ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="上传时间" width="170">
          <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              size="small"
              type="primary"
              :disabled="row.status !== 'completed'"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button
              size="small"
              type="warning"
              :loading="reindexingId === row.id"
              :disabled="row.status === 'processing'"
              @click="handleReindex(row)"
            >
              重建索引
            </el-button>
            <el-button
              size="small"
              type="danger"
              :disabled="row.status === 'processing'"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && kbList.length === 0" description="暂无文档，请上传" :image-size="100" />
    </el-card>

    <!-- 查看内容弹窗 -->
    <el-dialog v-model="viewVisible" :title="viewTitle" width="800px" destroy-on-close>
      <div v-loading="viewLoading">
        <div class="text-sm text-slate-500 mb-3">共 {{ chunks.length }} 个片段</div>
        <div v-for="(chunk, idx) in chunks" :key="idx" class="chunk-card">
          <div class="chunk-index">#{{ idx + 1 }}</div>
          <div class="chunk-text">{{ chunk }}</div>
        </div>
        <el-empty v-if="!viewLoading && chunks.length === 0" description="无内容" :image-size="60" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled, Upload, Search, Refresh } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import {
  uploadKnowledgeBase,
  getKnowledgeBaseList,
  deleteKnowledgeBase,
  reindexKnowledgeBase,
  searchKnowledge,
  getKnowledgeBaseChunks
} from '../../api/knowledgeBase'

const authStore = useAuthStore()

const acceptFormats = '.pdf,.doc,.docx,.txt,.md'
const allowedTypes = ['pdf', 'doc', 'docx', 'txt', 'md']

// Upload form
const uploadForm = ref({ name: '', description: '' })
const fileList = ref([])
const uploadRef = ref(null)
const uploading = ref(false)
const consentChecked = ref(false)

const canUpload = computed(() => {
  return uploadForm.value.name.trim() && fileList.value.length > 0 && consentChecked.value
})

// List
const kbList = ref([])
const loading = ref(false)
const reindexingId = ref(null)

// Search
const searchQuery = ref('')
const searching = ref(false)
const searchResults = ref([])

// View chunks
const viewVisible = ref(false)
const viewTitle = ref('')
const viewLoading = ref(false)
const chunks = ref([])

onMounted(() => {
  loadList()
})

async function loadList() {
  loading.value = true
  try {
    const shopId = authStore.user?.shopId
    if (!shopId) return
    const res = await getKnowledgeBaseList(shopId)
    kbList.value = res.data || []
  } catch (e) {
    ElMessage.error('加载知识库列表失败')
  } finally {
    loading.value = false
  }
}

function handleFileChange(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!allowedTypes.includes(ext)) {
    ElMessage.warning(`不支持的文件类型: .${ext}`)
    fileList.value = []
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.warning('文件大小不能超过 10MB')
    fileList.value = []
    return
  }
}

function handleFileRemove() {
  // fileList is reactive via v-model
}

function handleExceed() {
  ElMessage.warning('只能上传一个文件')
}

function resetUpload() {
  uploadForm.value = { name: '', description: '' }
  fileList.value = []
  consentChecked.value = false
  uploadRef.value?.clearFiles()
}

async function handleUpload() {
  if (!canUpload.value) return
  uploading.value = true
  try {
    const file = fileList.value[0].raw
    const formData = new FormData()
    formData.append('file', file)
    formData.append('shopId', authStore.user?.shopId)
    formData.append('name', uploadForm.value.name.trim())
    if (uploadForm.value.description.trim()) {
      formData.append('description', uploadForm.value.description.trim())
    }
    await uploadKnowledgeBase(formData)
    ElMessage.success('上传成功，文档正在处理中')
    resetUpload()
    loadList()
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '上传失败')
  } finally {
    uploading.value = false
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(
      `确定要删除「${row.name}」吗？删除后文档及向量数据将被永久清除。`,
      '确认删除',
      { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
    )
    await deleteKnowledgeBase(row.id)
    ElMessage.success('删除成功')
    loadList()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error(e.response?.data?.message || '删除失败')
    }
  }
}

async function handleReindex(row) {
  reindexingId.value = row.id
  try {
    await reindexKnowledgeBase(row.id)
    ElMessage.success('重新索引已开始')
    loadList()
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '重建索引失败')
  } finally {
    reindexingId.value = null
  }
}

async function handleView(row) {
  viewVisible.value = true
  viewTitle.value = row.name
  viewLoading.value = true
  chunks.value = []
  try {
    const res = await getKnowledgeBaseChunks(row.id)
    chunks.value = res.data || []
  } catch (e) {
    ElMessage.error('获取内容失败')
    viewVisible.value = false
  } finally {
    viewLoading.value = false
  }
}

async function handleSearch() {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    return
  }
  searching.value = true
  searchResults.value = []
  try {
    const shopId = authStore.user?.shopId
    if (!shopId) return
    const res = await searchKnowledge(shopId, searchQuery.value.trim(), 5)
    searchResults.value = res.data || []
  } catch (e) {
    ElMessage.error('搜索失败')
  } finally {
    searching.value = false
  }
}

function statusType(status) {
  const map = { completed: 'success', processing: 'warning', failed: 'danger' }
  return map[status] || 'info'
}

function statusText(status) {
  const map = { completed: '已完成', processing: '处理中', failed: '处理失败' }
  return map[status] || status || '未知'
}

function formatFileSize(bytes) {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatTime(time) {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.search-result-item {
  padding: 10px 14px;
  margin-bottom: 6px;
  background: #f8fafc;
  border-left: 3px solid #6366f1;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.7;
  color: #334155;
}

.chunk-card {
  padding: 12px 16px;
  margin-bottom: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}

.chunk-index {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 6px;
  font-weight: 600;
}

.chunk-text {
  font-size: 14px;
  line-height: 1.8;
  color: #334155;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
