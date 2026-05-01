<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition ease-out duration-300"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition ease-in duration-200"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div
        v-if="visible"
        class="fixed top-4 left-4 sm:left-auto sm:right-4 z-50 sm:max-w-sm w-auto sm:w-full max-w-[calc(100vw-2rem)]"
        role="alert"
        :aria-live="currentType === 'error' ? 'assertive' : 'polite'"
      >
        <div
          class="flex items-center p-4 rounded-lg shadow-lg"
          :class="bgClasses"
        >
          <div class="flex-shrink-0">
            <component :is="iconComponent" class="h-6 w-6" :class="iconClasses" />
          </div>
          <div class="ml-3 flex-1">
            <p class="text-sm font-medium" :class="textClasses">
              {{ currentMessage }}
            </p>
          </div>
          <button
            @click="close"
            class="ml-4 flex-shrink-0 rounded-lg p-1.5 inline-flex focus:outline-none focus:ring-2"
            :class="buttonClasses"
          >
            <span class="sr-only">关闭</span>
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  InformationCircleIcon, 
  ExclamationTriangleIcon 
} from '@heroicons/vue/24/solid'

const props = defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['success', 'error', 'info', 'warning'].includes(value)
  },
  duration: {
    type: Number,
    default: 3000
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const visible = ref(false)
const currentMessage = ref(props.message)
const currentType = ref(props.type)
let timer = null

// 暴露show方法供父组件调用
const show = (message, type = 'info', duration = 3000) => {
  currentMessage.value = message
  currentType.value = type
  visible.value = true
  
  if (timer) {
    clearTimeout(timer)
  }
  
  if (duration > 0) {
    timer = setTimeout(() => {
      close()
    }, duration)
  }
}

defineExpose({ show })

const iconComponent = computed(() => {
  const icons = {
    success: CheckCircleIcon,
    error: XCircleIcon,
    info: InformationCircleIcon,
    warning: ExclamationTriangleIcon
  }
  return icons[currentType.value]
})

const bgClasses = computed(() => {
  const classes = {
    success: 'bg-green-50 border border-green-200',
    error: 'bg-red-50 border border-red-200',
    info: 'bg-blue-50 border border-blue-200',
    warning: 'bg-yellow-50 border border-yellow-200'
  }
  return classes[currentType.value]
})

const iconClasses = computed(() => {
  const classes = {
    success: 'text-green-500',
    error: 'text-red-500',
    info: 'text-blue-500',
    warning: 'text-yellow-500'
  }
  return classes[currentType.value]
})

const textClasses = computed(() => {
  const classes = {
    success: 'text-green-800',
    error: 'text-red-800',
    info: 'text-blue-800',
    warning: 'text-yellow-800'
  }
  return classes[currentType.value]
})

const buttonClasses = computed(() => {
  const classes = {
    success: 'text-green-500 hover:bg-green-100 focus:ring-green-500',
    error: 'text-red-500 hover:bg-red-100 focus:ring-red-500',
    info: 'text-blue-500 hover:bg-blue-100 focus:ring-blue-500',
    warning: 'text-yellow-500 hover:bg-yellow-100 focus:ring-yellow-500'
  }
  return classes[currentType.value]
})

const close = () => {
  visible.value = false
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  emit('close')
}

watch(() => props.show, (newVal) => {
  if (newVal) {
    currentMessage.value = props.message
    currentType.value = props.type
    visible.value = true
    if (props.duration > 0) {
      timer = setTimeout(() => {
        close()
      }, props.duration)
    }
  } else {
    close()
  }
})

onMounted(() => {
  if (props.show) {
    currentMessage.value = props.message
    currentType.value = props.type
    visible.value = true
    if (props.duration > 0) {
      timer = setTimeout(() => {
        close()
      }, props.duration)
    }
  }
})
</script>
