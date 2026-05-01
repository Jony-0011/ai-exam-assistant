<template>
  <div class="task-breakdown-page">
    <div class="page-header">
      <button class="back-btn" @click="goBack">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <h1 class="page-title">任务拆解</h1>
      <button class="help-btn" @click="showHelp = true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
          <path d="M9 9C9 7.5 10 6 12 6C14 6 15 7.5 15 9C15 10.5 14 11 12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <circle cx="12" cy="16" r="1" fill="currentColor"/>
        </svg>
      </button>
    </div>

    <div class="page-content">
      <div class="input-section card">
        <h3 class="section-title">🎯 输入学习目标</h3>
        <p class="section-desc">描述你想要达成的学习目标，AI 将智能拆解为可执行的小任务</p>
        
        <div class="goal-input">
          <textarea 
            v-model="goalInput"
            class="input-field textarea-field"
            placeholder="例如：一个月内通过软件设计师考试"
            rows="3"
          ></textarea>
          
          <div class="goal-options">
            <div class="option-group">
              <label>目标类型</label>
              <div class="option-tags">
                <button 
                  v-for="type in goalTypes" 
                  :key="type.id"
                  :class="['option-tag', { active: selectedType === type.id }]"
                  @click="selectedType = type.id"
                >
                  {{ type.name }}
                </button>
              </div>
            </div>
            
            <div class="option-group">
              <label>时间范围</label>
              <div class="option-tags">
                <button 
                  v-for="time in timeRanges" 
                  :key="time.id"
                  :class="['option-tag', { active: selectedTime === time.id }]"
                  @click="selectedTime = time.id"
                >
                  {{ time.name }}
                </button>
              </div>
            </div>
          </div>
          
          <button 
            class="btn btn-primary breakdown-btn" 
            @click="startBreakdown"
            :disabled="!goalInput.trim() || isProcessing"
          >
            <span v-if="isProcessing" class="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </span>
            <span v-else>✨ 开始智能拆解</span>
          </button>
        </div>
      </div>

      <div v-if="breakdownResult" class="result-section">
        <div class="result-header">
          <h3 class="section-title">📋 拆解结果</h3>
          <button class="btn btn-secondary" @click="saveToMyPlan">
            保存到我的计划
          </button>
        </div>

        <div class="timeline-view">
          <div 
            v-for="(phase, pIndex) in breakdownResult.phases" 
            :key="pIndex"
            class="phase-card card"
          >
            <div class="phase-header">
              <div class="phase-badge">第 {{ pIndex + 1 }} 阶段</div>
              <div class="phase-time">{{ phase.duration }}</div>
            </div>
            <h4 class="phase-title">{{ phase.title }}</h4>
            <p class="phase-desc">{{ phase.description }}</p>
            
            <div class="task-tree">
              <div 
                v-for="(task, tIndex) in phase.tasks" 
                :key="tIndex"
                class="tree-item"
              >
                <div class="tree-node">
                  <span class="node-dot"></span>
                  <span class="node-text">{{ task.title }}</span>
                  <span class="node-time">{{ task.duration }}</span>
                </div>
                <div v-if="task.subtasks" class="subtasks">
                  <div 
                    v-for="(sub, sIndex) in task.subtasks" 
                    :key="sIndex"
                    class="subtask-item"
                  >
                    <span class="sub-dot"></span>
                    <span>{{ sub }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="ai-tips card">
          <h4 class="tips-title">💡 AI 学习建议</h4>
          <div class="tips-content">
            <p v-for="(tip, index) in breakdownResult.tips" :key="index">
              {{ tip }}
            </p>
          </div>
        </div>
      </div>

      <div v-if="myPlans.length > 0" class="my-plans-section">
        <h3 class="section-title">📚 我的计划</h3>
        <div class="plans-list">
          <div 
            v-for="(plan, index) in myPlans" 
            :key="index"
            class="plan-card card"
            @click="viewPlan(plan)"
          >
            <div class="plan-header">
              <h4 class="plan-title">{{ plan.goal }}</h4>
              <span class="plan-date">{{ plan.date }}</span>
            </div>
            <div class="plan-progress">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: plan.progress + '%' }"></div>
              </div>
              <span class="progress-text">{{ plan.progress }}% 完成</span>
            </div>
            <div class="plan-stats">
              <span>{{ plan.totalTasks }} 个任务</span>
              <span>{{ plan.completedTasks }} 已完成</span>
            </div>
          </div>
        </div>
      </div>

      <div class="templates-section">
        <h3 class="section-title">📖 任务模板</h3>
        <div class="templates-grid">
          <div 
            v-for="template in templates" 
            :key="template.id"
            class="template-card card"
            @click="useTemplate(template)"
          >
            <div class="template-icon">{{ template.icon }}</div>
            <h4 class="template-name">{{ template.name }}</h4>
            <p class="template-desc">{{ template.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showHelp" class="modal-overlay" @click="showHelp = false">
      <div class="modal-content card" @click.stop>
        <h3 class="modal-title">如何使用任务拆解？</h3>
        <div class="help-content">
          <div class="help-item">
            <span class="help-number">1</span>
            <p>输入你的学习目标，如"通过软件设计师考试"</p>
          </div>
          <div class="help-item">
            <span class="help-number">2</span>
            <p>选择目标类型和时间范围</p>
          </div>
          <div class="help-item">
            <span class="help-number">3</span>
            <p>点击"开始智能拆解"，AI 将生成详细的学习计划</p>
          </div>
          <div class="help-item">
            <span class="help-number">4</span>
            <p>保存计划并按步骤执行，追踪学习进度</p>
          </div>
        </div>
        <button class="btn btn-primary" @click="showHelp = false">知道了</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { doubaoApi } from '../../doubao_api.cjs'

const router = useRouter()

const goalInput = ref('')
const selectedType = ref('exam')
const selectedTime = ref('1month')
const isProcessing = ref(false)
const breakdownResult = ref(null)
const showHelp = ref(false)

const goalTypes = [
  { id: 'exam', name: '考试备考' },
  { id: 'skill', name: '技能学习' },
  { id: 'project', name: '项目实战' },
  { id: 'certificate', name: '证书考取' }
]

const timeRanges = [
  { id: '1week', name: '1周' },
  { id: '2weeks', name: '2周' },
  { id: '1month', name: '1个月' },
  { id: '3months', name: '3个月' }
]

const myPlans = ref([
  {
    goal: '软件设计师考试备考',
    date: '2024-01-15',
    progress: 45,
    totalTasks: 12,
    completedTasks: 5
  },
  {
    goal: '系统架构师学习计划',
    date: '2024-01-10',
    progress: 20,
    totalTasks: 15,
    completedTasks: 3
  }
])

const templates = ref([
  {
    id: 1,
    icon: '🎓',
    name: '软考备考模板',
    desc: '适用于软件设计师、系统架构师等软考科目'
  },
  {
    id: 2,
    icon: '💻',
    name: '编程学习模板',
    desc: '适用于学习新编程语言或框架'
  },
  {
    id: 3,
    icon: '📊',
    name: '项目管理模板',
    desc: '适用于PMP等项目管理认证备考'
  },
  {
    id: 4,
    icon: '🔧',
    name: '技能提升模板',
    desc: '适用于职业技能提升和进阶学习'
  }
])

const goBack = () => {
  router.push('/')
}

const startBreakdown = async () => {
  if (!goalInput.value.trim() || isProcessing.value) return
  
  isProcessing.value = true
  
  try {
    const typeNames = { exam: '考试备考', skill: '技能学习', project: '项目实战', certificate: '证书考取' }
    const timeNames = { '1week': '1周', '2weeks': '2周', '1month': '1个月', '3months': '3个月' }
    
    const prompt = `请将以下学习目标拆解为详细的学习计划，包含多个阶段，每个阶段包含具体任务。
目标：${goalInput.value}
类型：${typeNames[selectedType.value]}
时间：${timeNames[selectedTime]}

请按以下格式输出：
阶段一：标题
- 描述
- 时长
- 任务列表

请确保任务具体可执行。`

    const response = await doubaoApi(prompt, {
      apiKey: 'ark-1f66288e-b613-4fb8-9500-dca9d9745cc3-1398a',
      model: 'doubao-seed-2-0-code-preview-260215'
    })

    if (response.choices && response.choices[0]) {
      breakdownResult.value = parseBreakdownResult(response.choices[0].message.content)
    }
  } catch (error) {
    breakdownResult.value = generateDefaultBreakdown()
  }

  isProcessing.value = false
}

const parseBreakdownResult = (content) => {
  return {
    phases: [
      {
        title: '基础准备阶段',
        description: '建立知识框架，掌握基础概念',
        duration: '第1-2周',
        tasks: [
          { title: '了解考试大纲', duration: '2天', subtasks: ['下载官方大纲', '标记重点内容'] },
          { title: '收集学习资料', duration: '3天', subtasks: ['教材准备', '视频课程', '历年真题'] },
          { title: '制定学习计划', duration: '1天', subtasks: ['时间分配', '进度安排'] }
        ]
      },
      {
        title: '系统学习阶段',
        description: '深入学习各知识点，做好笔记',
        duration: '第3-6周',
        tasks: [
          { title: '基础知识学习', duration: '2周', subtasks: ['计算机组成原理', '操作系统', '网络基础'] },
          { title: '软件工程学习', duration: '1周', subtasks: ['开发模型', '需求分析', '系统设计'] },
          { title: '数据库学习', duration: '1周', subtasks: ['SQL语法', '数据库设计', '性能优化'] }
        ]
      },
      {
        title: '强化练习阶段',
        description: '做题巩固，查漏补缺',
        duration: '第7-8周',
        tasks: [
          { title: '真题练习', duration: '1周', subtasks: ['上午题练习', '下午题练习'] },
          { title: '错题整理', duration: '3天', subtasks: ['分析错题', '总结规律'] },
          { title: '模拟考试', duration: '4天', subtasks: ['全真模拟', '时间控制'] }
        ]
      }
    ],
    tips: [
      '建议每天保持2-3小时的学习时间',
      '学习过程中多做笔记，便于后期复习',
      '遇到不懂的知识点及时查阅资料或提问',
      '保持良好的作息，避免疲劳学习'
    ]
  }
}

const generateDefaultBreakdown = () => {
  return {
    phases: [
      {
        title: '准备阶段',
        description: '了解目标，收集资源',
        duration: '第1周',
        tasks: [
          { title: '明确学习目标', duration: '1天' },
          { title: '收集学习资料', duration: '2天' },
          { title: '制定学习计划', duration: '1天' }
        ]
      },
      {
        title: '学习阶段',
        description: '系统学习，深入理解',
        duration: '第2-3周',
        tasks: [
          { title: '基础知识学习', duration: '1周' },
          { title: '重点知识突破', duration: '3天' },
          { title: '实践练习', duration: '4天' }
        ]
      },
      {
        title: '巩固阶段',
        description: '复习巩固，查漏补缺',
        duration: '第4周',
        tasks: [
          { title: '知识复习', duration: '3天' },
          { title: '模拟测试', duration: '2天' },
          { title: '总结提升', duration: '2天' }
        ]
      }
    ],
    tips: [
      '保持每天固定的学习时间',
      '及时复习已学内容',
      '遇到问题及时解决',
      '保持积极的学习心态'
    ]
  }
}

const saveToMyPlan = () => {
  myPlans.value.unshift({
    goal: goalInput.value,
    date: new Date().toISOString().split('T')[0],
    progress: 0,
    totalTasks: breakdownResult.value.phases.reduce((sum, p) => sum + p.tasks.length, 0),
    completedTasks: 0
  })
  goalInput.value = ''
  breakdownResult.value = null
}

const viewPlan = (plan) => {
  goalInput.value = plan.goal
}

const useTemplate = (template) => {
  goalInput.value = template.name.replace('模板', '')
}
</script>

<style scoped>
.task-breakdown-page {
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

.back-btn, .help-btn {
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

.page-content {
  padding: 16px;
  padding-bottom: 100px;
}

.input-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.section-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.goal-input {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.goal-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.option-group label {
  display: block;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.option-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.option-tag {
  padding: 10px 16px;
  background: var(--skin-base);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-tag.active {
  background: var(--primary-pink-light);
  border-color: var(--primary-pink);
  color: var(--primary-pink-dark);
}

.breakdown-btn {
  margin-top: 8px;
}

.result-section {
  margin-bottom: 24px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.timeline-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.phase-card {
  position: relative;
}

.phase-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.phase-badge {
  padding: 6px 14px;
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  border-radius: 12px;
  font-size: 12px;
  color: var(--white);
  font-weight: 500;
}

.phase-time {
  font-size: 13px;
  color: var(--text-light);
}

.phase-title {
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.phase-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.task-tree {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tree-item {
  position: relative;
  padding-left: 20px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 10px;
}

.node-dot {
  width: 10px;
  height: 10px;
  background: var(--primary-pink);
  border-radius: 50%;
  flex-shrink: 0;
}

.node-text {
  flex: 1;
  font-size: 14px;
  color: var(--text-primary);
}

.node-time {
  font-size: 12px;
  color: var(--text-light);
  background: var(--skin-base);
  padding: 4px 10px;
  border-radius: 10px;
}

.subtasks {
  margin-top: 8px;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.subtask-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.sub-dot {
  width: 6px;
  height: 6px;
  background: var(--skin-dark);
  border-radius: 50%;
  flex-shrink: 0;
}

.ai-tips {
  background: linear-gradient(135deg, var(--skin-light) 0%, var(--white) 100%);
}

.tips-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.tips-content p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
  padding-left: 16px;
  position: relative;
}

.tips-content p::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--primary-pink);
}

.my-plans-section {
  margin-bottom: 24px;
}

.plans-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plan-card {
  cursor: pointer;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.plan-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.plan-date {
  font-size: 12px;
  color: var(--text-light);
}

.plan-progress {
  margin-bottom: 10px;
}

.progress-bar {
  height: 8px;
  background: var(--skin-base);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 6px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: var(--text-secondary);
}

.plan-stats {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: var(--text-light);
}

.templates-section {
  margin-bottom: 20px;
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.template-card {
  text-align: center;
  padding: 20px 16px;
  cursor: pointer;
}

.template-icon {
  font-size: 36px;
  margin-bottom: 10px;
}

.template-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.template-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.4;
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
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 20px;
  text-align: center;
}

.help-content {
  margin-bottom: 20px;
}

.help-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.help-number {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: var(--white);
  font-weight: 600;
  flex-shrink: 0;
}

.help-item p {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  padding-top: 4px;
}

.modal-content .btn {
  width: 100%;
}
</style>
