<template>
  <div class="page-container" style="max-width: 1400px">
    <div class="chat-layout">
      <!-- 左侧会话列表 -->
      <aside :class="['chat-sidebar', { 'sidebar-collapsed': !sidebarVisible }]">
        <div class="sidebar-header">
          <span class="sidebar-title">对话列表</span>
          <el-button size="small" type="primary" :icon="Plus" @click="handleNewChat">
            新对话
          </el-button>
        </div>
        <div class="sidebar-list">
          <div
            v-for="s in sessions"
            :key="s.sessionId"
            :class="['session-item', activeSessionId === s.sessionId ? 'session-item-active' : '']"
            @click="handleSwitchSession(s.sessionId)"
          >
            <div class="session-item-main">
              <span class="session-item-title">{{ s.title || '新对话' }}</span>
              <span class="session-item-date">{{ formatDate(s.updatedAt || s.createdAt) }}</span>
            </div>
            <el-button
              class="session-delete-btn"
              size="small"
              :icon="Delete"
              text
              @click.stop="handleDeleteSession(s.sessionId)"
            />
          </div>
          <el-empty v-if="!sessions.length" description="暂无对话" :image-size="60" />
        </div>
      </aside>

      <!-- 右侧聊天区 -->
      <main class="chat-main">
        <!-- 空状态 -->
        <template v-if="!activeSessionId">
          <div class="chat-empty">
            <svg class="chat-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
            </svg>
            <p class="text-slate-500 mt-4">点击左侧"新对话"或下方输入框开始</p>
          </div>
        </template>

        <!-- 聊天内容 -->
        <template v-else>
          <div class="chat-header">
            <button class="sidebar-toggle-btn" @click="sidebarVisible = !sidebarVisible">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 3v18" />
                <path v-if="!sidebarVisible" d="M16 9l3 3-3 3" />
                <path v-else d="M15 9l-3 3 3 3" />
              </svg>
            </button>
            <span class="chat-header-title">{{ currentSession?.title || '新对话' }}</span>
          </div>
          <div ref="messagesRef" class="chat-messages">
            <template v-for="(msg, i) in messages" :key="i">
              <!-- 用户消息 -->
              <div v-if="isUserRole(msg.role)" class="msg-row-user">
                <div class="msg-bubble-user">{{ msg.content }}</div>
              </div>
              <!-- AI 回复：分割线 + 居中固定宽度 markdown + 分割线 -->
              <div v-else class="msg-row-assistant">
                <hr class="msg-divider" />
                <div class="msg-bubble-assistant">
                  <div class="markdown-body" v-html="renderMarkdown(msg.content)" />
                  <span v-if="streaming && i === messages.length - 1" class="typing-cursor" />
                </div>
                <hr class="msg-divider" />
              </div>
            </template>
          </div>
        </template>

        <!-- 输入区 -->
        <div class="chat-input-area">
          <el-input
            v-model="inputText"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 4 }"
            :disabled="streaming"
            placeholder="输入消息，Enter 发送，Shift+Enter 换行"
            resize="none"
            @keydown="handleKeydown"
          />
          <el-select
            v-model="selectedModelKey"
            class="model-select"
            popper-class="model-select-popper"
            placement="bottom"
            :disabled="streaming"
            @change="handleModelChange"
          >
            <template #prefix>
              <img :src="getProviderIcon(currentModel?.provider)" class="model-icon" alt="" />
            </template>
            <el-option
              v-for="m in models"
              :key="m.key"
              :label="m.name"
              :value="m.key"
            >
              <div class="model-option">
                <img :src="getProviderIcon(m.provider)" class="model-option-icon" alt="" />
                <div class="model-option-text">
                  <div class="model-option-name">{{ m.name }}</div>
                  <div class="model-option-desc">{{ m.description }}</div>
                </div>
              </div>
            </el-option>
          </el-select>
          <el-button
            v-if="!streaming"
            type="primary"
            :icon="Promotion"
            :disabled="!inputText.trim()"
            @click="handleSend"
          >
            发送
          </el-button>
          <el-button
            v-else
            type="danger"
            :icon="VideoPause"
            @click="handleStop"
          >
            停止
          </el-button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { Plus, Delete, Promotion, VideoPause } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { marked } from 'marked'
import { useAuthStore } from '../../stores/auth'
import { createSession, listSessions, getSessionMessages, deleteSession, listModels, chatStream } from '../../api/ai'

const authStore = useAuthStore()
const userId = computed(() => authStore.user?.id)
const shopId = computed(() => authStore.user?.shopId)

const sessions = ref([])
const activeSessionId = ref(null)
const messages = ref([])
const inputText = ref('')
const streaming = ref(false)
const messagesRef = ref(null)
const sidebarVisible = ref(true)

const models = ref([])
const selectedModelKey = ref('')

let streamAbort = null

const currentSession = computed(() =>
  sessions.value.find(s => s.sessionId === activeSessionId.value)
)

const currentModel = computed(() =>
  models.value.find(m => m.key === selectedModelKey.value) || models.value[0]
)

const iconModules = import.meta.glob('../../assets/ai-providers/*.{svg,png}', { eager: true, query: '?url', import: 'default' })
// 构建大小写不敏感的查找表
const iconMap = new Map()
for (const [path, url] of Object.entries(iconModules)) {
  const filename = path.replace(/^.*[\\/]/, '').toLowerCase() // "deepseek.svg"
  iconMap.set(filename, url)
  const basename = filename.replace(/\.(svg|png)$/, '') // "deepseek"
  iconMap.set(basename, url)
}
const defaultIcon = iconMap.get('default')

function getProviderIcon(provider) {
  if (!provider) return defaultIcon
  const name = provider.toLowerCase().replace(/\s+/g, '')
  return iconMap.get(name) || defaultIcon
}

function handleModelChange() {
  localStorage.setItem('ai-preferred-model', selectedModelKey.value)
}

async function loadModelList() {
  try {
    const list = await listModels()
    models.value = list || []
    const saved = localStorage.getItem('ai-preferred-model')
    if (saved && models.value.some(m => m.key === saved)) {
      selectedModelKey.value = saved
    } else {
      const def = models.value.find(m => m.isDefault) || models.value[0]
      selectedModelKey.value = def?.key || ''
    }
  } catch (e) {
    console.error('加载模型列表失败', e)
  }
}

function formatDate(d) {
  if (!d) return ''
  const date = new Date(d)
  const now = new Date()
  const diff = now - date
  if (diff < 86400000 && now.getDate() === date.getDate()) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

function isUserRole(role) {
  return (role || '').toUpperCase() === 'USER'
}

function renderMarkdown(text) {
  if (!text) return ''
  return marked.parse(text)
}

async function loadSessions() {
  try {
    const list = await listSessions(userId.value)
    sessions.value = (list || []).sort((a, b) => {
      const da = new Date(a.updatedAt || a.createdAt || 0)
      const db = new Date(b.updatedAt || b.createdAt || 0)
      return db - da
    })
  } catch (e) {
    console.error('加载会话列表失败', e)
  }
}

async function loadMessages(sessionId) {
  try {
    const res = await getSessionMessages(sessionId)
    messages.value = (res || []).map(m => ({
      role: m.role,
      content: m.content || ''
    }))
  } catch (e) {
    console.error('加载消息失败', e)
    messages.value = []
  }
}

async function handleNewChat() {
  if (streaming.value) {
    streamAbort?.abort()
    streaming.value = false
  }
  activeSessionId.value = null
  messages.value = []
}

async function handleSwitchSession(sessionId) {
  if (sessionId === activeSessionId.value) return
  if (streaming.value) {
    streamAbort?.abort()
    streaming.value = false
  }
  activeSessionId.value = sessionId
  messages.value = []
  await loadMessages(sessionId)
  await scrollToBottom()
}

async function handleDeleteSession(sessionId) {
  try {
    await ElMessageBox.confirm('确定删除该会话及其所有消息？', '确认删除', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  try {
    await deleteSession(sessionId)
    sessions.value = sessions.value.filter(s => s.sessionId !== sessionId)
    if (activeSessionId.value === sessionId) {
      activeSessionId.value = sessions.value[0]?.sessionId || null
      if (activeSessionId.value) {
        await loadMessages(activeSessionId.value)
      } else {
        messages.value = []
      }
    }
    ElMessage.success('已删除')
  } catch (e) {
    ElMessage.error('删除失败: ' + (e.message || '未知错误'))
  }
}

async function handleSend() {
  const text = inputText.value.trim()
  if (!text || streaming.value) return

  inputText.value = ''

  // 无会话时自动创建
  if (!activeSessionId.value) {
    try {
      const sid = await createSession(userId.value, shopId.value)
      activeSessionId.value = sid
      sessions.value.unshift({
        sessionId: sid,
        title: '新对话',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    } catch (e) {
      ElMessage.error('创建会话失败: ' + (e.message || '未知错误'))
      return
    }
  }

  // 添加用户消息
  messages.value.push({ role: 'USER', content: text })
  // AI 占位消息
  messages.value.push({ role: 'ASSISTANT', content: '' })
  streaming.value = true
  await scrollToBottom()

  const aiMsgIndex = messages.value.length - 1

  streamAbort = chatStream({
    message: text,
    userId: userId.value,
    sessionId: activeSessionId.value,
    modelKey: selectedModelKey.value,
    shopId: shopId.value,
    onDelta: (fullText) => {
      messages.value[aiMsgIndex].content = fullText
      scrollToBottom()
    },
    onDone: () => {
      messages.value[aiMsgIndex].content = messages.value[aiMsgIndex].content || '(无响应)'
      streaming.value = false
      streamAbort = null
      loadSessions() // 刷新列表以获取 AI 生成的标题
      scrollToBottom()
    },
    onError: (err) => {
      messages.value[aiMsgIndex].content = messages.value[aiMsgIndex].content || ''
      if (messages.value[aiMsgIndex].content) {
        messages.value[aiMsgIndex].content += '\n\n---\n⚠️ 响应中断: ' + err
      } else {
        messages.value[aiMsgIndex].content = '⚠️ 请求失败: ' + err
      }
      streaming.value = false
      streamAbort = null
      scrollToBottom()
    }
  })
}

function handleStop() {
  if (streamAbort) {
    streamAbort.abort()
    streamAbort = null
  }
  streaming.value = false
  ElMessage.info('已停止生成')
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

onMounted(async () => {
  if (!userId.value) return
  await Promise.all([loadSessions(), loadModelList()])
  if (sessions.value.length) {
    activeSessionId.value = sessions.value[0].sessionId
    await loadMessages(activeSessionId.value)
    await scrollToBottom()
  }
})
</script>

<style scoped>
/* ===== Layout ===== */
.chat-layout {
  display: flex;
  height: calc(100vh - 120px);
  border-radius: 0.75rem;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}

/* ===== Sidebar ===== */
.chat-sidebar {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #f1f5f9;
  background: #fafbfc;
  transition: width 0.3s ease, opacity 0.3s ease, border-width 0.3s ease;
  overflow: hidden;
}

.chat-sidebar.sidebar-collapsed {
  width: 0;
  min-width: 0;
  padding: 0;
  border-right-width: 0;
  opacity: 0;
  pointer-events: none;
}

/* 侧边栏内所有文字禁止换行，收起时干净切入切出 */
.chat-sidebar,
.chat-sidebar * {
  white-space: nowrap;
}

/* ===== Sidebar Toggle Button ===== */
.sidebar-toggle-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  flex-shrink: 0;
  margin-right: 4px;
}

.sidebar-toggle-btn:hover {
  background: #e2e8f0;
  color: #334155;
}

.sidebar-toggle-btn svg {
  width: 16px;
  height: 16px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.sidebar-title {
  font-weight: 600;
  font-size: 0.9rem;
  color: #334155;
}

.sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.session-item {
  display: flex;
  align-items: center;
  padding: 0.65rem 0.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background 0.15s;
  margin-bottom: 2px;
}

.session-item:hover { background: #e2e8f0; }
.session-item-active { background: #e0f2fe !important; }

.session-item-main {
  flex: 1;
  min-width: 0;
}

.session-item-title {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.session-item-date {
  display: block;
  font-size: 0.72rem;
  color: #94a3b8;
  margin-top: 2px;
}

.session-delete-btn {
  opacity: 0;
  transition: opacity 0.15s;
  flex-shrink: 0;
  color: #94a3b8;
}
.session-item:hover .session-delete-btn { opacity: 1; }
.session-delete-btn:hover { color: #ef4444 !important; }

/* ===== Main Chat ===== */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #fff;
}

.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #cbd5e1;
}

.chat-empty-icon {
  width: 56px;
  height: 56px;
  color: #cbd5e1;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid #f1f5f9;
  background: #fafbfc;
}

.chat-header-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #334155;
}

.model-select {
  width: 180px;
  flex-shrink: 0;
}

.model-select :deep(.el-select__wrapper) {
  border-radius: 24px !important;
}

.model-select :deep(.el-input__wrapper) {
  border-radius: 24px !important;
}

.model-select :deep(.el-input__prefix) {
  left: 10px;
}

.model-select :deep(.el-input__inner) {
  padding-left: 28px;
}

.model-icon {
  width: 16px;
  height: 16px;
}

.model-option {
  display: flex;
  align-items: center;
  gap: 10px;
}

.model-option-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.model-option-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
}

.model-option-name {
  font-weight: 500;
  font-size: 0.9rem;
  line-height: 1.4;
}

.model-option-desc {
  font-size: 0.75rem;
  color: #94a3b8;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
  scroll-behavior: smooth;
}

/* ===== Message Bubbles ===== */
.msg-row-user {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
}

.msg-row-assistant {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0.75rem 0;
}

.msg-divider {
  width: 100%;
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 0;
}

.msg-bubble-user {
  max-width: 70%;
  background: linear-gradient(135deg, #0891b2, #06b6d4);
  color: #fff;
  border-radius: 1rem 1rem 0.25rem 1rem;
  padding: 0.65rem 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-bubble-assistant {
  width: 720px;
  max-width: 92%;
  padding: 0.75rem 0;
  font-size: 0.875rem;
  line-height: 1.7;
  color: #334155;
  margin: 0.75rem 0;
}

/* ===== Markdown Content ===== */
.markdown-body :deep(h1) { font-size: 1.25rem; font-weight: 700; margin: 1rem 0 0.5rem; color: #0f172a; }
.markdown-body :deep(h2) { font-size: 1.1rem;  font-weight: 700; margin: 0.85rem 0 0.4rem; color: #0f172a; }
.markdown-body :deep(h3) { font-size: 1rem;    font-weight: 600; margin: 0.7rem 0 0.3rem; color: #1e293b; }
.markdown-body :deep(p)  { margin: 0.4rem 0; }
.markdown-body :deep(ul),
.markdown-body :deep(ol) { padding-left: 1.5rem; margin: 0.4rem 0; }
.markdown-body :deep(li) { margin: 0.2rem 0; }
.markdown-body :deep(code) {
  background: #f1f5f9;
  padding: 0.12rem 0.35rem;
  border-radius: 0.25rem;
  font-size: 0.82rem;
  color: #e11d48;
}
.markdown-body :deep(pre) {
  background: #1e293b;
  color: #e2e8f0;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  margin: 0.6rem 0;
}
.markdown-body :deep(pre code) {
  background: none;
  color: inherit;
  padding: 0;
}
.markdown-body :deep(blockquote) {
  border-left: 3px solid #06b6d4;
  padding-left: 0.75rem;
  color: #64748b;
  margin: 0.5rem 0;
}
.markdown-body :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 0.5rem 0;
  font-size: 0.82rem;
}
.markdown-body :deep(th),
.markdown-body :deep(td) {
  border: 1px solid #e2e8f0;
  padding: 0.4rem 0.65rem;
  text-align: left;
}
.markdown-body :deep(th) { background: #f8fafc; font-weight: 600; }
.markdown-body :deep(hr) { border: none; border-top: 1px solid #e2e8f0; margin: 0.8rem 0; }
.markdown-body :deep(strong) { font-weight: 700; color: #0f172a; }
.markdown-body :deep(a) { color: #0891b2; text-decoration: underline; }

/* ===== Typing Cursor ===== */
.typing-cursor {
  display: inline-block;
  width: 8px;
  height: 16px;
  background: #0891b2;
  animation: blink 0.9s infinite;
  vertical-align: text-bottom;
  border-radius: 1px;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

/* ===== Input Area ===== */
.chat-input-area {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid #e2e8f0;
  background: #fafbfc;
}

.chat-input-area :deep(.el-textarea) {
  flex: 1;
}

.chat-input-area :deep(.el-textarea__inner) {
  border-radius: 24px;
  padding: 8px 16px;
  line-height: 1.5;
}

.chat-input-area .el-button {
  border-radius: 24px;
  flex-shrink: 0;
}

/* ===== Scrollbar ===== */
.chat-messages::-webkit-scrollbar,
.sidebar-list::-webkit-scrollbar { width: 5px; }
.chat-messages::-webkit-scrollbar-thumb,
.sidebar-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

@media (max-width: 900px) {
  .chat-sidebar { width: 240px; }
}
@media (max-width: 640px) {
  .chat-layout { height: calc(100vh - 100px); border-radius: 0; }
  .chat-sidebar { position: fixed; top: 0; left: 0; bottom: 0; z-index: 200; width: 260px; }
  .chat-sidebar.sidebar-collapsed { width: 0; }
  .chat-main { min-width: 0; }
  .msg-bubble-assistant { max-width: 100% !important; padding: 0.75rem; }
}
</style>

<!-- 非 scoped：popper 被 teleport 到 body，scoped 样式无法穿透 -->
<style>
.model-select-popper,
.model-select-popper.el-popper {
  width: 216px !important;
  max-height: 320px !important;
  border-radius: 16px !important;
  overflow: hidden !important;
}

.model-select-popper .el-select-dropdown {
  border-radius: 16px !important;
  overflow: hidden !important;
}

.model-select-popper .el-select-dropdown__wrap {
  max-height: 320px !important;
  border-radius: 16px !important;
}

.model-select-popper .el-select-dropdown__item {
  padding: 10px 12px !important;
  height: auto !important;
}
</style>
