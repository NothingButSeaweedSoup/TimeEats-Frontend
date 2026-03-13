<template>
  <div class="w-full">
    <!-- 切换按钮 -->
    <div class="flex justify-center space-x-2 mb-4">
      <button
        v-for="type in chartTypes"
        :key="type.value"
        @click="currentType = type.value"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
          currentType === type.value
            ? 'bg-cyan-600 text-white shadow-md'
            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
        ]"
      >
        {{ type.label }}
      </button>
    </div>

    <!-- 图表容器 -->
    <div ref="chartRef" class="w-full h-64"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})

const chartRef = ref(null)
let chartInstance = null
const currentType = ref('income')

const chartTypes = [
  { value: 'income', label: '每日入账' },
  { value: 'expenditure', label: '每日支出' },
  { value: 'profit', label: '净利润' }
]

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

// 更新图表数据
const updateChart = () => {
  if (!chartInstance || !props.data || props.data.length === 0) return

  // 提取日期和数据
  const dates = props.data.map(item => {
    const date = new Date(item.salesDate)
    return `${date.getMonth() + 1}/${date.getDate()}`
  })

  let seriesData = []
  let seriesName = ''
  let color = ''

  switch (currentType.value) {
    case 'income':
      seriesData = props.data.map(item => item.totalIncome || 0)
      seriesName = '每日入账'
      color = '#06b6d4' // cyan-500
      break
    case 'expenditure':
      seriesData = props.data.map(item => item.expenditure || 0)
      seriesName = '每日支出'
      color = '#f97316' // orange-500
      break
    case 'profit':
      seriesData = props.data.map(item => 
        (item.totalIncome || 0) - (item.expenditure || 0)
      )
      seriesName = '净利润'
      color = '#10b981' // emerald-500
      break
  }

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      textStyle: {
        color: '#334155'
      },
      formatter: (params) => {
        const param = params[0]
        return `${param.axisValue}<br/>${param.marker}${param.seriesName}: ¥${param.value.toFixed(2)}`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      axisLine: {
        lineStyle: {
          color: '#e2e8f0'
        }
      },
      axisLabel: {
        color: '#64748b'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#64748b',
        formatter: (value) => `¥${value}`
      },
      splitLine: {
        lineStyle: {
          color: '#f1f5f9',
          type: 'dashed'
        }
      }
    },
    series: [
      {
        name: seriesName,
        type: 'line',
        smooth: true,
        data: seriesData,
        lineStyle: {
          color: color,
          width: 3
        },
        itemStyle: {
          color: color
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: color + '40' // 25% opacity
              },
              {
                offset: 1,
                color: color + '00' // 0% opacity
              }
            ]
          }
        },
        emphasis: {
          focus: 'series'
        }
      }
    ]
  }

  chartInstance.setOption(option)
}

// 监听数据变化
watch(() => props.data, () => {
  nextTick(() => {
    updateChart()
  })
}, { deep: true })

// 监听类型切换
watch(currentType, () => {
  updateChart()
})

// 组件挂载时初始化
onMounted(() => {
  initChart()
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    if (chartInstance) {
      chartInstance.resize()
    }
  })
})

// 组件卸载时销毁图表
import { onUnmounted } from 'vue'
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
})
</script>
