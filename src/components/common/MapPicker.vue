<template>
  <div class="w-full h-full relative">
    <!-- 加载提示 -->
    <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg z-20">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p class="text-gray-600">加载地图中...</p>
      </div>
    </div>

    <div id="amap-container" class="w-full h-full rounded-lg"></div>
    
    <!-- 搜索框 -->
    <div class="absolute top-4 left-4 right-4 z-10">
      <div class="flex space-x-2">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索地址..."
          class="flex-1 px-4 py-2 bg-white rounded-lg shadow-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          @keyup.enter="searchLocation"
        />
        <button
          @click="searchLocation"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
        >
          搜索
        </button>
      </div>
      <!-- 搜索结果列表 -->
      <div v-if="searchResults.length > 0" class="mt-2 bg-white rounded-lg shadow-lg max-h-60 overflow-y-auto">
        <div
          v-for="(result, index) in searchResults"
          :key="index"
          @click="selectSearchResult(result)"
          class="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
        >
          <div class="font-medium text-gray-900">{{ result.name }}</div>
          <div class="text-sm text-gray-600">{{ result.address }}</div>
        </div>
      </div>
    </div>

    <!-- 定位按钮 -->
    <button
      @click="getCurrentLocation"
      class="absolute top-20 right-4 z-10 p-3 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
      title="定位到当前位置"
    >
      <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </button>

    <!-- 当前位置信息和确定按钮 -->
    <div v-if="tempAddress" class="absolute bottom-4 left-4 right-4 z-10 bg-white p-4 rounded-lg shadow-lg">
      <div class="text-sm text-gray-600 mb-1">当前选择位置</div>
      <div class="font-medium text-gray-900 mb-2">{{ tempAddress.fullAddress || tempAddress }}</div>
      <div class="text-xs text-gray-500 mb-3">
        经度: {{ tempLocation.lng.toFixed(6) }} | 纬度: {{ tempLocation.lat.toFixed(6) }}
      </div>
      <button
        @click="confirmLocation"
        class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        确定选择此位置
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ lng: 116.397428, lat: 39.90923 })
  }
})

const emit = defineEmits(['update:modelValue', 'addressChange'])

const loading = ref(true)
const searchKeyword = ref('')
const searchResults = ref([])
const tempLocation = ref(props.modelValue)
const tempAddress = ref('')
const selectedLocation = ref(props.modelValue)
const selectedAddress = ref('')

let map = null
let marker = null
let geocoder = null
let geolocation = null

// 初始化高德地图
const initMap = () => {
  const amapKey = import.meta.env.VITE_AMAP_KEY
  const amapSecret = import.meta.env.VITE_AMAP_SECRET

  if (!amapKey || amapKey === 'your_amap_key_here') {
    console.error('请在.env文件中配置VITE_AMAP_KEY')
    loading.value = false
    return
  }

  // 设置安全密钥
  if (amapSecret && amapSecret !== 'your_amap_secret_here') {
    window._AMapSecurityConfig = {
      securityJsCode: amapSecret
    }
  }

  // 加载高德地图JS API
  const script = document.createElement('script')
  script.src = `https://webapi.amap.com/maps?v=2.0&key=${amapKey}&plugin=AMap.Geocoder,AMap.Geolocation,AMap.PlaceSearch`
  script.onload = () => {
    createMap()
  }
  script.onerror = () => {
    console.error('高德地图加载失败')
    loading.value = false
  }
  document.head.appendChild(script)
}

// 创建地图实例
const createMap = () => {
  // 先尝试获取用户当前位置
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { longitude, latitude } = position.coords
        tempLocation.value = { lng: longitude, lat: latitude }
        selectedLocation.value = { lng: longitude, lat: latitude }
        initMapWithLocation(longitude, latitude)
      },
      (error) => {
        console.warn('无法获取当前位置，使用默认位置', error)
        initMapWithLocation(tempLocation.value.lng, tempLocation.value.lat)
      }
    )
  } else {
    initMapWithLocation(tempLocation.value.lng, tempLocation.value.lat)
  }
}

// 使用指定位置初始化地图
const initMapWithLocation = (lng, lat) => {
  map = new AMap.Map('amap-container', {
    zoom: 15,
    center: [lng, lat],
    viewMode: '3D'
  })

  // 创建标记
  marker = new AMap.Marker({
    position: [lng, lat],
    draggable: true
  })
  map.add(marker)

  // 初始化地理编码
  geocoder = new AMap.Geocoder()

  // 初始化定位插件
  geolocation = new AMap.Geolocation({
    enableHighAccuracy: true,
    timeout: 10000
  })

  // 获取初始位置的地址
  getAddress(lng, lat)

  // 地图点击事件
  map.on('click', (e) => {
    const { lng, lat } = e.lnglat
    updateTempLocation(lng, lat)
  })

  // 标记拖拽事件
  marker.on('dragend', (e) => {
    const { lng, lat } = e.lnglat
    updateTempLocation(lng, lat)
  })

  loading.value = false
}

// 更新临时位置（未确认）
const updateTempLocation = (lng, lat) => {
  console.log('更新临时位置:', lng, lat)
  tempLocation.value = { lng, lat }
  marker.setPosition([lng, lat])
  map.setCenter([lng, lat])
  
  // 获取地址信息
  getAddress(lng, lat, true)
}

// 确认位置
const confirmLocation = () => {
  console.log('确认位置:', tempLocation.value, tempAddress.value)
  selectedLocation.value = { ...tempLocation.value }
  selectedAddress.value = tempAddress.value
  
  // 触发更新事件，传递完整的地址信息
  emit('update:modelValue', selectedLocation.value)
  emit('location-selected', {
    province: tempAddress.value.province,
    city: tempAddress.value.city,
    district: tempAddress.value.district,
    detailAddress: tempAddress.value.detailAddress,
    longitude: tempLocation.value.lng,
    latitude: tempLocation.value.lat
  })
  
  alert('位置已确认！')
}

// 根据经纬度获取地址
const getAddress = (lng, lat, isTemp = false) => {
  if (!geocoder) {
    console.warn('Geocoder未初始化')
    return
  }

  console.log('获取地址:', lng, lat, 'isTemp:', isTemp)

  geocoder.getAddress([lng, lat], (status, result) => {
    console.log('地址解析状态:', status)
    console.log('地址解析结果:', result)
    
    if (status === 'complete' && result.info === 'OK') {
      const regeocode = result.regeocode
      const addressComponent = regeocode.addressComponent
      const address = regeocode.formattedAddress
      
      console.log('解析的地址:', address)
      console.log('地址组件:', addressComponent)
      
      if (isTemp) {
        tempAddress.value = {
          fullAddress: address,
          province: addressComponent.province || '',
          city: addressComponent.city || '',
          district: addressComponent.district || '',
          detailAddress: addressComponent.township + addressComponent.street + addressComponent.streetNumber || ''
        }
      } else {
        tempAddress.value = {
          fullAddress: address,
          province: addressComponent.province || '',
          city: addressComponent.city || '',
          district: addressComponent.district || '',
          detailAddress: addressComponent.township + addressComponent.street + addressComponent.streetNumber || ''
        }
        selectedAddress.value = tempAddress.value
      }
    } else {
      console.error('地址解析失败:', status, result)
    }
  })
}

// 搜索位置
const searchLocation = () => {
  if (!searchKeyword.value) {
    alert('请输入搜索关键词')
    return
  }

  // 确保AMap已加载
  if (typeof AMap === 'undefined') {
    alert('地图还未加载完成，请稍后再试')
    return
  }

  console.log('开始搜索:', searchKeyword.value)

  const placeSearch = new AMap.PlaceSearch({
    pageSize: 10,
    pageIndex: 1
  })

  placeSearch.search(searchKeyword.value, (status, result) => {
    console.log('搜索状态:', status)
    console.log('搜索结果:', result)
    
    if (status === 'complete' && result.poiList && result.poiList.pois.length > 0) {
      searchResults.value = result.poiList.pois.map(poi => ({
        name: poi.name,
        address: poi.address || '',
        location: poi.location
      }))
      console.log('搜索结果列表:', searchResults.value)
    } else {
      searchResults.value = []
      alert('未找到相关地点，请尝试其他关键词')
    }
  })
}

// 选择搜索结果
const selectSearchResult = (result) => {
  console.log('选择搜索结果:', result)
  const { lng, lat } = result.location
  updateTempLocation(lng, lat)
  searchResults.value = []
  searchKeyword.value = ''
}

// 获取当前位置
const getCurrentLocation = () => {
  if (!geolocation) return

  geolocation.getCurrentPosition((status, result) => {
    if (status === 'complete') {
      const { lng, lat } = result.position
      updateTempLocation(lng, lat)
    } else {
      // 使用浏览器原生定位作为备选
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { longitude, latitude } = position.coords
            updateTempLocation(longitude, latitude)
          },
          (error) => {
            console.error('定位失败', error)
            alert('无法获取当前位置，请检查定位权限')
          }
        )
      }
    }
  })
}

// 监听外部传入的位置变化
watch(() => props.modelValue, (newVal) => {
  if (newVal && (newVal.lng !== selectedLocation.value.lng || newVal.lat !== selectedLocation.value.lat)) {
    selectedLocation.value = newVal
    tempLocation.value = newVal
    if (marker) {
      marker.setPosition([newVal.lng, newVal.lat])
      map.setCenter([newVal.lng, newVal.lat])
      getAddress(newVal.lng, newVal.lat)
    }
  }
}, { deep: true })

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (map) {
    map.destroy()
  }
})
</script>

<style scoped>
#amap-container {
  min-height: 400px;
}
</style>
