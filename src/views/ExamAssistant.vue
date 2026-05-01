<template>
  <div class="exam-assistant-page">
    <div class="page-header">
      <button class="back-btn" @click="goBack">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <h1 class="page-title">软考助手</h1>
      <div class="header-right"></div>
    </div>

    <div class="tab-nav">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        :class="['tab-item', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-text">{{ tab.name }}</span>
      </button>
    </div>

    <div class="page-content">
      <div v-if="activeTab === 'qa'" class="tab-content">
        <div class="chat-container">
          <div class="chat-messages" ref="messagesContainer">
            <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
              <div class="message-avatar">
                {{ msg.role === 'user' ? '👤' : '🤖' }}
              </div>
              <div class="message-content">
                <div class="message-text" v-html="formatMessage(msg.content)"></div>
              </div>
            </div>
            <div v-if="isLoading" class="message assistant">
              <div class="message-avatar">🤖</div>
              <div class="message-content">
                <div class="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="chat-input-area">
            <div class="quick-questions">
              <button 
                v-for="q in quickQuestions" 
                :key="q" 
                class="quick-q-btn"
                @click="askQuestion(q)"
              >
                {{ q }}
              </button>
            </div>
            <div class="input-wrapper">
              <textarea 
                v-model="userInput"
                class="input-field textarea-field"
                placeholder="输入你的问题..."
                @keydown.enter.prevent="sendMessage"
                rows="1"
              ></textarea>
              <button class="send-btn" @click="sendMessage" :disabled="!userInput.trim() || isLoading">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'search'" class="tab-content">
        <div class="search-section">
          <div class="search-box">
            <input 
              v-model="searchKeyword"
              type="text" 
              class="input-field search-input"
              placeholder="搜索知识点..."
              @keyup.enter="searchKnowledge"
            />
            <button class="search-btn" @click="searchKnowledge">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2"/>
                <path d="M21 21L16.65 16.65" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <div class="hot-topics">
            <h3 class="section-title">热门知识点</h3>
            <div class="topic-tags">
              <button 
                v-for="topic in hotTopics" 
                :key="topic"
                class="topic-tag"
                @click="searchTopic(topic)"
              >
                {{ topic }}
              </button>
            </div>
          </div>

          <div v-if="searchResults.length > 0" class="search-results">
            <h3 class="section-title">搜索结果</h3>
            <div class="result-list">
              <div 
                v-for="(result, index) in searchResults" 
                :key="index"
                class="result-item card"
                @click="viewDetail(result)"
              >
                <h4 class="result-title">{{ result.title }}</h4>
                <p class="result-desc">{{ result.summary }}</p>
                <div class="result-meta">
                  <span class="meta-tag">{{ result.category }}</span>
                  <span class="meta-date">{{ result.date }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'tasks'" class="tab-content">
        <div class="tasks-section">
          <div class="tasks-header">
            <h3 class="section-title">学习任务规划</h3>
            <button class="btn btn-primary" @click="showTaskModal = true">
              <span>+</span> 新建任务
            </button>
          </div>

          <div class="task-breakdown-card card">
            <h4 class="card-subtitle">AI 智能拆解</h4>
            <p class="card-desc">输入你的学习目标，AI 将自动拆解为可执行的小任务</p>
            <div class="breakdown-input">
              <textarea 
                v-model="taskGoal"
                class="input-field textarea-field"
                placeholder="例如：一个月内掌握软件设计师考试的所有知识点"
              ></textarea>
              <button class="btn btn-primary" @click="breakdownTask" :disabled="!taskGoal.trim() || isBreakingDown">
                {{ isBreakingDown ? '拆解中...' : '开始拆解' }}
              </button>
            </div>
          </div>

          <div v-if="brokenTasks.length > 0" class="broken-tasks">
            <h4 class="section-title">拆解结果</h4>
            <div class="task-list">
              <div v-for="(task, index) in brokenTasks" :key="index" class="task-item card">
                <div class="task-header">
                  <span class="task-number">任务 {{ index + 1 }}</span>
                  <span class="task-time">{{ task.duration }}</span>
                </div>
                <h5 class="task-title">{{ task.title }}</h5>
                <p class="task-desc">{{ task.description }}</p>
                <div class="task-actions">
                  <button class="action-btn" @click="addToMyTasks(task)">
                    <span>+</span> 添加到我的任务
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="my-tasks">
            <h4 class="section-title">我的任务</h4>
            <div v-if="myTasks.length === 0" class="empty-state">
              <span class="empty-icon">📝</span>
              <p>暂无任务，点击上方新建任务</p>
            </div>
            <div v-else class="task-list">
              <div v-for="(task, index) in myTasks" :key="index" class="my-task-item card">
                <div class="task-checkbox" @click="toggleTask(index)">
                  <span :class="['checkbox', { checked: task.completed }]">
                    {{ task.completed ? '✓' : '' }}
                  </span>
                </div>
                <div class="task-info">
                  <h5 :class="['task-title', { completed: task.completed }]">{{ task.title }}</h5>
                  <p class="task-meta">{{ task.duration }} · {{ task.category }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'notes'" class="tab-content">
        <div class="notes-section">
          <div class="notes-header">
            <h3 class="section-title">学习笔记</h3>
            <button class="btn btn-secondary" @click="syncFromIMA">
              从 IMA 同步
            </button>
          </div>
          
          <div v-if="notes.length === 0" class="empty-state">
            <span class="empty-icon">📚</span>
            <p>暂无笔记，开始学习后会自动同步</p>
          </div>

          <div v-else class="notes-list">
            <div v-for="(note, index) in notes" :key="index" class="note-item card">
              <h4 class="note-title">{{ note.title }}</h4>
              <p class="note-preview">{{ note.preview }}</p>
              <div class="note-meta">
                <span class="note-date">{{ note.date }}</span>
                <span class="note-source">{{ note.source }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showTaskModal" class="modal-overlay" @click="showTaskModal = false">
      <div class="modal-content card" @click.stop>
        <h3 class="modal-title">新建任务</h3>
        <div class="form-group">
          <label>任务名称</label>
          <input v-model="newTask.title" type="text" class="input-field" placeholder="输入任务名称" />
        </div>
        <div class="form-group">
          <label>预计时长</label>
          <input v-model="newTask.duration" type="text" class="input-field" placeholder="例如：2小时" />
        </div>
        <div class="form-group">
          <label>任务分类</label>
          <select v-model="newTask.category" class="input-field">
            <option value="">选择分类</option>
            <option value="基础知识">基础知识</option>
            <option value="应用技术">应用技术</option>
            <option value="案例分析">案例分析</option>
            <option value="论文写作">论文写作</option>
          </select>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showTaskModal = false">取消</button>
          <button class="btn btn-primary" @click="createTask">创建</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { doubaoApi } from '../../doubao_api.cjs'

const router = useRouter()
const route = useRoute()

const tabs = [
  { id: 'qa', name: '智能答疑', icon: '💬' },
  { id: 'search', name: '知识检索', icon: '🔍' },
  { id: 'tasks', name: '任务拆解', icon: '📋' },
  { id: 'notes', name: '学习笔记', icon: '📝' }
]

const activeTab = ref('qa')
const userInput = ref('')
const messages = ref([])
const isLoading = ref(false)
const messagesContainer = ref(null)

const searchKeyword = ref('')
const searchResults = ref([])
const hotTopics = ref([
  '软件工程', '数据库设计', '网络基础', '操作系统', 
  '数据结构', '算法分析', '系统架构', '项目管理'
])

const taskGoal = ref('')
const isBreakingDown = ref(false)
const brokenTasks = ref([])
const myTasks = ref([])
const showTaskModal = ref(false)
const newTask = ref({
  title: '',
  duration: '',
  category: ''
})

const notes = ref([])

const quickQuestions = ref([
  '软件设计师考试重点是什么？',
  '如何备考系统架构师？',
  '数据库设计有哪些原则？'
])

onMounted(() => {
  const tab = route.query.tab
  if (tab) {
    activeTab.value = tab
  }
  
  messages.value.push({
    role: 'assistant',
    content: '你好！我是软考助手，可以帮你解答软考相关问题、检索知识点、拆解学习任务。有什么可以帮你的吗？'
  })
})

const goBack = () => {
  router.push('/')
}

const formatMessage = (content) => {
  return content.replace(/\n/g, '<br>')
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  if (!userInput.value.trim() || isLoading.value) return
  
  const question = userInput.value.trim()
  messages.value.push({ role: 'user', content: question })
  userInput.value = ''
  isLoading.value = true
  
  await scrollToBottom()

  try {
    const response = await doubaoApi(question, {
      apiKey: 'ark-1f66288e-b613-4fb8-9500-dca9d9745cc3-1398a',
      model: 'doubao-seed-2-0-code-preview-260215'
    })

    if (response.choices && response.choices[0]) {
      messages.value.push({
        role: 'assistant',
        content: response.choices[0].message.content
      })
    } else {
      messages.value.push({
        role: 'assistant',
        content: '抱歉，我暂时无法回答这个问题，请稍后再试。'
      })
    }
  } catch (error) {
    messages.value.push({
      role: 'assistant',
      content: '抱歉，服务暂时不可用，请稍后再试。'
    })
  }

  isLoading.value = false
  await scrollToBottom()
}

const askQuestion = (q) => {
  userInput.value = q
  sendMessage()
}

const searchKnowledge = async () => {
  if (!searchKeyword.value.trim()) return
  
  searchResults.value = [
    {
      title: `${searchKeyword.value} - 核心概念`,
      summary: '这是关于该知识点的核心概念和重要内容摘要...',
      category: '基础知识',
      date: '2024-01-15'
    },
    {
      title: `${searchKeyword.value} - 实战应用`,
      summary: '该知识点在实际项目中的应用案例和最佳实践...',
      category: '应用技术',
      date: '2024-01-14'
    }
  ]
}

const searchTopic = (topic) => {
  searchKeyword.value = topic
  searchKnowledge()
}

const viewDetail = (result) => {
  userInput.value = `请详细讲解：${result.title}`
  activeTab.value = 'qa'
}

const breakdownTask = async () => {
  if (!taskGoal.value.trim() || isBreakingDown.value) return
  
  isBreakingDown.value = true
  
  try {
    const prompt = `请将以下学习目标拆解为具体的学习任务，每个任务包含：标题、描述、预计时长。学习目标：${taskGoal.value}`
    
    const response = await doubaoApi(prompt, {
      apiKey: 'ark-1f66288e-b613-4fb8-9500-dca9d9745cc3-1398a',
      model: 'doubao-seed-2-0-code-preview-260215'
    })

    if (response.choices && response.choices[0]) {
      const content = response.choices[0].message.content
      brokenTasks.value = parseTasksFromAI(content)
    }
  } catch (error) {
    brokenTasks.value = [
      { title: '基础知识复习', description: '复习软件工程、数据库等基础知识', duration: '1周' },
      { title: '重点知识突破', description: '针对考试重点进行深入学习', duration: '2周' },
      { title: '真题练习', description: '完成历年真题，熟悉考试题型', duration: '1周' }
    ]
  }

  isBreakingDown.value = false
}

const parseTasksFromAI = (content) => {
  const tasks = []
  const lines = content.split('\n')
  let currentTask = null

  for (const line of lines) {
    if (line.match(/^[一二三四五六七八九十\d]+[、.．]/)) {
      if (currentTask) tasks.push(currentTask)
      currentTask = {
        title: line.replace(/^[一二三四五六七八九十\d]+[、.．]\s*/, ''),
        description: '',
        duration: '待定'
      }
    } else if (currentTask && line.trim()) {
      if (line.includes('时') || line.includes('天') || line.includes('周')) {
        currentTask.duration = line.trim()
      } else {
        currentTask.description += line.trim() + ' '
      }
    }
  }

  if (currentTask) tasks.push(currentTask)
  return tasks.length > 0 ? tasks : [
    { title: '制定学习计划', description: '根据考试大纲制定详细学习计划', duration: '1天' },
    { title: '系统学习', description: '按计划系统学习各知识点', duration: '3周' },
    { title: '模拟练习', description: '完成模拟试题，检验学习效果', duration: '1周' }
  ]
}

const addToMyTasks = (task) => {
  myTasks.value.push({
    ...task,
    completed: false
  })
}

const toggleTask = (index) => {
  myTasks.value[index].completed = !myTasks.value[index].completed
}

const createTask = () => {
  if (!newTask.value.title) return
  
  myTasks.value.push({
    ...newTask.value,
    completed: false
  })
  
  newTask.value = { title: '', duration: '', category: '' }
  showTaskModal.value = false
}

const syncFromIMA = () => {
  notes.value = [
    {
      title: '软件工程基础笔记',
      preview: '软件生命周期、开发模型、需求分析...',
      date: '2024-01-15',
      source: 'IMA知识库'
    },
    {
      title: '数据库设计要点',
      preview: '范式理论、ER图设计、SQL优化...',
      date: '2024-01-14',
      source: 'IMA知识库'
    }
  ]
}
</script>

<style scoped>
.exam-assistant-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF5F5 0%, #FFF9F9 100%);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--white);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: var(--skin-base);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-primary);
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.header-right {
  width: 40px;
}

.tab-nav {
  display: flex;
  padding: 12px 16px;
  gap: 8px;
  overflow-x: auto;
  background: var(--white);
  border-bottom: 1px solid var(--skin-base);
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border: none;
  background: var(--skin-light);
  border-radius: var(--radius-md);
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.tab-item.active {
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  color: var(--white);
  box-shadow: 0 4px 15px rgba(245, 181, 197, 0.4);
}

.tab-icon {
  font-size: 16px;
}

.page-content {
  padding: 16px;
  padding-bottom: 100px;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 0;
}

.message {
  display: flex;
  margin-bottom: 16px;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--skin-base);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.message.user .message-avatar {
  background: var(--primary-pink-light);
  margin-left: 12px;
}

.message.assistant .message-avatar {
  margin-right: 12px;
}

.message-content {
  max-width: 75%;
}

.message-text {
  padding: 14px 18px;
  border-radius: var(--radius-lg);
  font-size: 15px;
  line-height: 1.6;
}

.message.user .message-text {
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  color: var(--white);
  border-bottom-right-radius: 4px;
}

.message.assistant .message-text {
  background: var(--white);
  color: var(--text-primary);
  border-bottom-left-radius: 4px;
  box-shadow: var(--shadow-soft);
}

.chat-input-area {
  padding: 16px;
  background: var(--white);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.05);
}

.quick-questions {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin-bottom: 12px;
  padding-bottom: 8px;
}

.quick-q-btn {
  padding: 8px 14px;
  background: var(--skin-base);
  border: none;
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-q-btn:hover {
  background: var(--primary-pink-light);
  color: var(--text-primary);
}

.input-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.input-wrapper .input-field {
  flex: 1;
  max-height: 120px;
}

.send-btn {
  width: 48px;
  height: 48px;
  border: none;
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--white);
  transition: all 0.3s ease;
}

.send-btn:hover:not(:disabled) {
  transform: scale(1.05);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.search-section {
  padding-bottom: 20px;
}

.search-box {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.search-input {
  flex: 1;
}

.search-btn {
  width: 52px;
  height: 52px;
  border: none;
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--white);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.hot-topics {
  margin-bottom: 24px;
}

.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.topic-tag {
  padding: 10px 18px;
  background: var(--white);
  border: 2px solid var(--skin-base);
  border-radius: var(--radius-md);
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.topic-tag:hover {
  border-color: var(--primary-pink);
  background: var(--primary-pink-light);
}

.search-results {
  margin-top: 24px;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-item {
  cursor: pointer;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.result-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  line-height: 1.5;
}

.result-meta {
  display: flex;
  gap: 12px;
}

.meta-tag {
  padding: 4px 10px;
  background: var(--primary-pink-light);
  border-radius: 10px;
  font-size: 12px;
  color: var(--primary-pink-dark);
}

.meta-date {
  font-size: 12px;
  color: var(--text-light);
}

.tasks-section {
  padding-bottom: 20px;
}

.tasks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.task-breakdown-card {
  margin-bottom: 24px;
}

.card-subtitle {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.card-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.breakdown-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.broken-tasks {
  margin-bottom: 24px;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  padding: 16px;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.task-number {
  font-size: 12px;
  color: var(--primary-pink-dark);
  background: var(--primary-pink-light);
  padding: 4px 10px;
  border-radius: 10px;
}

.task-time {
  font-size: 12px;
  color: var(--text-light);
}

.task-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.task-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
  line-height: 1.5;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 8px 14px;
  background: var(--skin-base);
  border: none;
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: var(--primary-pink-light);
}

.my-tasks {
  margin-top: 24px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
  color: var(--text-secondary);
}

.my-task-item {
  display: flex;
  align-items: center;
  padding: 16px;
}

.task-checkbox {
  margin-right: 14px;
  cursor: pointer;
}

.checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid var(--skin-dark);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: var(--white);
  transition: all 0.3s ease;
}

.checkbox.checked {
  background: var(--primary-pink);
  border-color: var(--primary-pink);
}

.task-info {
  flex: 1;
}

.task-info .task-title {
  font-size: 15px;
  margin-bottom: 4px;
}

.task-info .task-title.completed {
  text-decoration: line-through;
  color: var(--text-light);
}

.task-meta {
  font-size: 12px;
  color: var(--text-light);
}

.notes-section {
  padding-bottom: 20px;
}

.notes-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.note-item {
  cursor: pointer;
}

.note-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.note-preview {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  line-height: 1.5;
}

.note-meta {
  display: flex;
  gap: 12px;
}

.note-date, .note-source {
  font-size: 12px;
  color: var(--text-light);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 20px;
  text-align: center;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.modal-actions .btn {
  flex: 1;
}
</style>
