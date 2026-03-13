<template>
  <div class="p-8 flex justify-center">
    <div class="w-full max-w-3xl">
      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold text-slate-800">新增商品</h1>
        <p class="text-sm text-slate-600 mt-2">填写商品信息和规格</p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <!-- 商品名称 -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-slate-700 mb-2">商品名称</label>
          <input
            v-model="newProduct.name"
            type="text"
            placeholder="请输入商品名称"
            class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <!-- 规格列表 -->
        <div class="mb-6">
          <div class="flex justify-between items-center mb-3">
            <label class="block text-sm font-medium text-slate-700">商品规格</label>
            <button
              @click="addSpec"
              class="text-sm text-cyan-600 hover:text-cyan-700 font-medium"
            >
              + 添加规格
            </button>
          </div>

          <div v-if="newProduct.specs.length === 0" class="text-center py-8 bg-slate-50 rounded-lg">
            <p class="text-slate-500 text-sm">暂无规格，点击"添加规格"按钮添加</p>
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="(spec, index) in newProduct.specs"
              :key="index"
              class="border border-slate-200 rounded-lg p-4 bg-slate-50"
            >
              <div class="flex justify-between items-start mb-3">
                <span class="text-sm font-medium text-slate-700">规格 {{ index + 1 }}</span>
                <button
                  @click="removeSpec(index)"
                  class="text-red-500 hover:text-red-700"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs text-slate-600 mb-1">规格名称</label>
                  <input
                    v-model="spec.specName"
                    type="text"
                    placeholder="如: 大份"
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                  />
                </div>
                <div>
                  <label class="block text-xs text-slate-600 mb-1">价格</label>
                  <input
                    v-model="spec.price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                  />
                </div>
                <div>
                  <label class="block text-xs text-slate-600 mb-1">单位</label>
                  <input
                    v-model="spec.unit"
                    type="text"
                    placeholder="如: 份"
                    class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex space-x-3">
          <button
            @click="resetForm"
            class="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
          >
            重置
          </button>
          <button
            @click="handleAddProduct"
            :disabled="submitting"
            class="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-lg hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ submitting ? '提交中...' : '确认添加' }}
          </button>
        </div>
      </div>
    </div>

    <Toast ref="toast" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { createProduct, createProductSpec } from '../../api/product'
import Toast from '../../components/common/Toast.vue'

const authStore = useAuthStore()
const toast = ref(null)
const submitting = ref(false)
const newProduct = ref({
  name: '',
  specs: []
})

const addSpec = () => {
  newProduct.value.specs.push({
    specName: '',
    price: '',
    unit: ''
  })
}

const removeSpec = (index) => {
  newProduct.value.specs.splice(index, 1)
}

const resetForm = () => {
  newProduct.value = {
    name: '',
    specs: []
  }
}

const handleAddProduct = async () => {
  if (!newProduct.value.name.trim()) {
    toast.value?.show('请输入商品名称', 'error')
    return
  }

  if (newProduct.value.specs.length === 0) {
    toast.value?.show('请至少添加一个规格', 'error')
    return
  }

  for (let i = 0; i < newProduct.value.specs.length; i++) {
    const spec = newProduct.value.specs[i]
    if (!spec.specName.trim()) {
      toast.value?.show(`规格 ${i + 1} 的名称不能为空`, 'error')
      return
    }
    if (!spec.price || parseFloat(spec.price) <= 0) {
      toast.value?.show(`规格 ${i + 1} 的价格必须大于0`, 'error')
      return
    }
    if (!spec.unit.trim()) {
      toast.value?.show(`规格 ${i + 1} 的单位不能为空`, 'error')
      return
    }
  }

  submitting.value = true
  try {
    // 1. 创建商品
    const productResult = await createProduct(authStore.user.shopId, {
      name: newProduct.value.name
    })

    console.log('创建商品结果:', productResult)

    if (productResult.code !== 200) {
      toast.value?.show(productResult.message || '创建商品失败', 'error')
      submitting.value = false
      return
    }

    const productId = productResult.data.id

    // 2. 批量创建规格
    const specPromises = newProduct.value.specs.map(spec => 
      createProductSpec(productId, {
        productId: productId,
        specName: spec.specName,
        price: parseFloat(spec.price),
        unit: spec.unit
      })
    )

    const specResults = await Promise.all(specPromises)
    console.log('创建规格结果:', specResults)

    // 检查是否所有规格都创建成功
    const allSuccess = specResults.every(result => result.code === 200)
    
    if (allSuccess) {
      toast.value?.show('商品添加成功', 'success')
      resetForm()
    } else {
      toast.value?.show('部分规格创建失败', 'error')
    }
  } catch (error) {
    console.error('添加商品失败:', error)
    toast.value?.show(error.message || '添加商品失败', 'error')
  } finally {
    submitting.value = false
  }
}
</script>
