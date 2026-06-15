<template>
  <div class="page-container">
    <h1 class="page-title">AI 模型配置</h1>
    <div v-if="loading" class="flex justify-center py-16">
      <el-skeleton :rows="5" animated style="width:100%" />
    </div>
    <template v-else>
      <el-alert type="warning" :closable="false" show-icon style="margin-bottom:1rem">
        修改配置后需要重启后端进程才能生效
      </el-alert>
      <el-card shadow="never" class="config-card">
        <el-form label-position="top">
          <el-form-item label="默认模型">
            <el-input v-model="config.defaultModel" />
          </el-form-item>
          <h3 style="margin:1.5rem 0 1rem;font-size:1rem;font-weight:600">模型列表</h3>
          <div v-for="(model, index) in config.models" :key="index" class="model-item">
            <div class="model-header">
              <span class="model-name">{{ model.name }}</span>
              <div class="flex gap-2">
                <el-switch v-model="model.enabled" active-text="启用" inactive-text="禁用" />
                <el-button size="small" type="danger" link @click="removeModel(index)">删除</el-button>
              </div>
            </div>
            <el-row :gutter="12">
              <el-col :span="8"><el-form-item label="Key"><el-input v-model="model.key" /></el-form-item></el-col>
              <el-col :span="8"><el-form-item label="名称"><el-input v-model="model.name" /></el-form-item></el-col>
              <el-col :span="8"><el-form-item label="Provider"><el-input v-model="model.provider" /></el-form-item></el-col>
            </el-row>
            <el-row :gutter="12">
              <el-col :span="12"><el-form-item label="Base URL"><el-input v-model="model.baseUrl" /></el-form-item></el-col>
              <el-col :span="12"><el-form-item label="API Key"><el-input v-model="model.apiKey" show-password /></el-form-item></el-col>
            </el-row>
            <el-row :gutter="12">
              <el-col :span="12"><el-form-item label="Model Name"><el-input v-model="model.modelName" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="Temperature"><el-input-number v-model="model.temperature" :min="0" :max="2" :step="0.1" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="Max Tokens"><el-input-number v-model="model.maxTokens" :min="256" :step="256" /></el-form-item></el-col>
              <el-col :span="4"><el-form-item label="Timeout"><el-input v-model="model.timeout" /></el-form-item></el-col>
            </el-row>
          </div>
          <el-button style="margin-top:0.5rem" @click="addModel">+ 添加模型</el-button>
        </el-form>
      </el-card>
      <div style="margin-top:1rem;text-align:right">
        <el-button type="primary" :loading="saving" @click="handleSave">保存配置</el-button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getAiConfig, updateAiConfig } from '../../api/admin'
import { ElMessage } from 'element-plus'

const config = reactive({ defaultModel: '', models: [] })
const loading = ref(true)
const saving = ref(false)

const addModel = () => {
  config.models.push({
    key: '', name: '', provider: '', baseUrl: '', apiKey: '',
    modelName: '', description: '', temperature: 0.7, maxTokens: 4096, timeout: '60s', enabled: true
  })
}

const removeModel = (index) => {
  config.models.splice(index, 1)
}

const handleSave = async () => {
  saving.value = true
  try {
    const result = await updateAiConfig({ ai: { chat: { defaultModel: config.defaultModel, models: config.models } } })
    if (result.code === 200) {
      ElMessage.success(result.message || '保存成功')
    } else {
      ElMessage.error(result.message || '保存失败')
    }
  } catch (e) { ElMessage.error(e.message || '保存失败') }
  finally { saving.value = false }
}

const normalizeModel = (m) => ({
  key: m.key || m['key'] || '',
  name: m.name || m['name'] || '',
  provider: m.provider || m['provider'] || '',
  baseUrl: m.baseUrl || m['base-url'] || '',
  apiKey: m.apiKey || m['api-key'] || '',
  modelName: m.modelName || m['model-name'] || '',
  description: m.description || m['description'] || '',
  temperature: Number(m.temperature || m['temperature'] || 0.7),
  maxTokens: Number(m.maxTokens || m['max-tokens'] || 4096),
  timeout: m.timeout || m['timeout'] || '60s',
  enabled: m.enabled !== undefined ? m.enabled : (m['enabled'] !== undefined ? m['enabled'] : true)
})

onMounted(async () => {
  try {
    const result = await getAiConfig()
    if (result.code === 200) {
      const chat = result.data?.chat
      if (chat) {
        config.defaultModel = chat.defaultModel || chat['default-model'] || ''
        config.models = (chat.models || []).map(normalizeModel)
      }
    }
  } catch (e) { console.error(e) }
  finally { loading.value = false }
})
</script>

<style scoped>
.page-container { padding: 1.5rem; }
.page-title { font-size: 1.25rem; font-weight: 700; color: #0f172a; margin: 0 0 1.5rem; }
.config-card { border: 1px solid #e2e8f0; border-radius: 0.875rem; }
.model-item { background: #f8fafc; border-radius: 0.75rem; padding: 1rem; margin-bottom: 1rem; border: 1px solid #e2e8f0; }
.model-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; }
.model-name { font-weight: 600; color: #0f172a; }
</style>
