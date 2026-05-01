<template>
  <div class="page-container">
    <div class="page-header">
      <span>新增商品</span>
    </div>

    <el-card shadow="never" style="max-width: 720px; margin: 0 auto">
      <el-form :model="newProduct" label-width="90px" label-position="left">
        <el-form-item label="商品名称">
          <el-input v-model="newProduct.name" placeholder="请输入商品名称" />
        </el-form-item>
      </el-form>

      <div class="flex justify-between items-center mb-3 mt-2">
        <span class="text-sm font-semibold text-slate-700">商品规格</span>
        <el-button link type="primary" @click="addSpec">+ 添加规格</el-button>
      </div>

      <div v-if="newProduct.specs.length === 0" class="text-center py-8 bg-slate-50 rounded-lg text-slate-400 text-sm mb-4">
        暂无规格，点击"添加规格"按钮添加
      </div>
      <div v-else class="space-y-3 mb-4">
        <el-card
          v-for="(spec, index) in newProduct.specs"
          :key="index"
          shadow="never"
          style="border: 1px solid #e2e8f0; border-radius: 8px"
        >
          <div class="flex justify-between items-center mb-2">
            <span class="text-sm text-slate-600">规格 {{ index + 1 }}</span>
            <el-button link type="danger" @click="removeSpec(index)"><el-icon><Delete /></el-icon></el-button>
          </div>
          <el-row :gutter="12">
            <el-col :xs="24" :sm="8">
              <el-form-item label="名称" label-width="40px">
                <el-input v-model="spec.specName" placeholder="如: 大份" size="small" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item label="价格" label-width="40px">
                <el-input v-model="spec.price" type="number" placeholder="0.00" size="small" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="8">
              <el-form-item label="单位" label-width="40px">
                <el-input v-model="spec.unit" placeholder="如: 份" size="small" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>
      </div>

      <div class="flex gap-3">
        <el-button style="flex: 1" @click="resetForm">重置</el-button>
        <el-button style="flex: 1" type="primary" :loading="submitting" @click="handleAddProduct">确认添加</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'
import { useAuthStore } from '../../stores/auth'
import { createProduct, createProductSpec } from '../../api/product'

const authStore = useAuthStore()
const submitting = ref(false)
const newProduct = ref({ name: '', specs: [] })

const addSpec = () => newProduct.value.specs.push({ specName: '', price: '', unit: '' })
const removeSpec = (index) => newProduct.value.specs.splice(index, 1)
const resetForm = () => { newProduct.value = { name: '', specs: [] } }

const handleAddProduct = async () => {
  if (!newProduct.value.name.trim()) { ElMessage.warning('请输入商品名称'); return }
  if (newProduct.value.specs.length === 0) { ElMessage.warning('请至少添加一个规格'); return }
  for (let i = 0; i < newProduct.value.specs.length; i++) {
    const s = newProduct.value.specs[i]
    if (!s.specName.trim()) { ElMessage.warning(`规格 ${i + 1} 名称不能为空`); return }
    if (!s.price || parseFloat(s.price) <= 0) { ElMessage.warning(`规格 ${i + 1} 价格必须大于0`); return }
    if (!s.unit.trim()) { ElMessage.warning(`规格 ${i + 1} 单位不能为空`); return }
  }
  submitting.value = true
  try {
    const productResult = await createProduct(authStore.user.shopId, { name: newProduct.value.name })
    if (productResult.code !== 200) { ElMessage.error(productResult.message || '创建商品失败'); return }
    const productId = productResult.data.id
    const results = await Promise.all(
      newProduct.value.specs.map(s => createProductSpec(productId, {
        productId, specName: s.specName, price: parseFloat(s.price), unit: s.unit
      }))
    )
    if (results.every(r => r.code === 200)) { ElMessage.success('商品添加成功'); resetForm() }
    else ElMessage.warning('部分规格创建失败')
  } catch (e) { ElMessage.error(e.message || '添加失败') }
  finally { submitting.value = false }
}
</script>
