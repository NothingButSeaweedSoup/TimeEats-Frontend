import request from '../utils/request'

const BASE = 'http://localhost:8081'

// ==================== Session CRUD ====================

export async function createSession(shopId) {
    const data = {}
    if (shopId) data.shopId = shopId
    const res = await request({ url: '/api/ai/session', method: 'post', data })
    return res.data // Result<String> → string
}

export async function listSessions() {
    const res = await request({ url: '/api/ai/sessions', method: 'get' })
    return res.data // Result<List<AiChatSession>> → array
}

export async function getSessionMessages(sessionId) {
    const res = await request({ url: `/api/ai/sessions/${sessionId}/messages`, method: 'get' })
    return res.data // Result<List<AiChatMessage>> → array
}

export function deleteSession(sessionId) {
    return request({ url: `/api/ai/sessions/${sessionId}`, method: 'delete' })
    // Result<Void>, caller just awaits for success/error
}

// ==================== Model List ====================

export async function listModels() {
    const res = await request({ url: '/api/ai/models', method: 'get' })
    return res.data // Result<List<ModelInfo>> → array
}

// ==================== SSE Streaming ====================

/**
 * SSE 流式对话（userId 由后端从 JWT Token 中提取，无需传递）
 * @param {Object} opts
 * @param {string} opts.message   用户消息
 * @param {string} opts.sessionId 会话ID
 * @param {string} opts.modelKey  模型key（可选）
 * @param {number} opts.shopId    店铺ID（可选）
 * @param {Function} opts.onDelta   收到完整累计文本回调 (fullText: string) => void
 * @param {Function} opts.onDone    完成回调 (fullText: string) => void
 * @param {Function} opts.onError  错误回调 (error: string) => void
 * @returns {{ abort: () => void }}
 */
export function chatStream({ message, sessionId, modelKey, shopId, onDelta, onDone, onError }) {
    const abortController = new AbortController()
    const params = new URLSearchParams({ message })
    if (sessionId) params.set('sessionId', sessionId)
    if (modelKey) params.set('modelKey', modelKey)
    if (shopId) params.set('shopId', shopId)

    const url = `${BASE}/api/ai/chat/stream?${params}`
    const token = localStorage.getItem('token')

    let fullText = ''
    let buffer = ''

    fetch(url, {
        signal: abortController.signal,
        headers: { Authorization: `Bearer ${token}` }
    })
        .then(async (response) => {
            if (!response.ok) {
                onError(`HTTP ${response.status}`)
                return
            }
            const reader = response.body.getReader()
            const decoder = new TextDecoder()
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                buffer += decoder.decode(value, { stream: true })

                // 按 \n\n 分割 SSE 事件
                const parts = buffer.split('\n\n')
                buffer = parts.pop()

                for (const part of parts) {
                    if (!part.trim()) continue
                    let eventType = ''
                    let dataLines = []
                    for (const line of part.split('\n')) {
                        if (line.startsWith('event:')) {
                            eventType = line.slice(6).trim()
                        } else if (line.startsWith('data:')) {
                            dataLines.push(line.slice(5))
                        }
                    }
                    const data = dataLines.join('\n')

                    if (eventType === 'message.delta') {
                        fullText += data
                        onDelta(fullText)
                    } else if (eventType === 'message.done') {
                        onDone(fullText)
                    } else if (eventType === 'error') {
                        onError(data)
                    }
                }
            }
            // 处理残留 buffer
            if (buffer.trim()) {
                const part = buffer.trim()
                let eventType = ''
                let dataLines = []
                for (const line of part.split('\n')) {
                    if (line.startsWith('event:')) {
                        eventType = line.slice(6).trim()
                    } else if (line.startsWith('data:')) {
                        dataLines.push(line.slice(5))
                    }
                }
                const data = dataLines.join('\n')
                if (eventType === 'message.delta') {
                    fullText += data
                    onDelta(fullText)
                } else if (eventType === 'message.done') {
                    onDone(fullText)
                } else if (eventType === 'error') {
                    onError(data)
                } else if (data) {
                    fullText += data
                    onDelta(fullText)
                }
            }
            // 安全兜底
            onDone(fullText)
        })
        .catch((err) => {
            if (err.name !== 'AbortError') {
                onError(err.message || '网络错误')
            }
        })

    return { abort: () => abortController.abort() }
}
