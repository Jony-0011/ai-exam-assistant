<template>
  <div class="home-page">
    <div class="header">
      <div class="header-content">
        <div class="logo-wrapper float-animation">
          <div class="logo-icon">📚</div>
        </div>
        <h1 class="title gradient-text">AI 考证助手</h1>
        <p class="subtitle">智能任务拆解与答疑系统</p>
      </div>
    </div>

    <div class="main-content">
      <div class="welcome-card card-large">
        <div class="welcome-text">
          <h2>欢迎使用</h2>
          <p>让AI助你轻松备考，智能拆解学习任务</p>
        </div>
        <div class="features-preview">
          <div class="feature-tag">
            <span class="tag-icon">🎯</span>
            <span>智能规划</span>
          </div>
          <div class="feature-tag">
            <span class="tag-icon">💡</span>
            <span>知识答疑</span>
          </div>
          <div class="feature-tag">
            <span class="tag-icon">📊</span>
            <span>进度追踪</span>
          </div>
        </div>
      </div>

      <div class="entry-section">
        <h3 class="section-title">选择功能入口</h3>
        
        <div class="entry-cards">
          <div class="entry-card card" @click="goToExamAssistant">
            <div class="card-icon-wrapper pink">
              <span class="card-icon">🎓</span>
            </div>
            <div class="card-content">
              <h4 class="card-title">软考助手</h4>
              <p class="card-desc">软考知识点答疑、历年真题解析、考试技巧指导</p>
              <div class="card-tags">
                <span class="mini-tag">智能答疑</span>
                <span class="mini-tag">真题解析</span>
                <span class="mini-tag">任务拆解</span>
              </div>
            </div>
            <div class="card-arrow">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>

          <div class="entry-card card" @click="goToTaskBreakdown">
            <div class="card-icon-wrapper orange">
              <span class="card-icon">📋</span>
            </div>
            <div class="card-content">
              <h4 class="card-title">任务拆解</h4>
              <p class="card-desc">将复杂学习任务拆解为可执行的小目标</p>
              <div class="card-tags">
                <span class="mini-tag">目标分解</span>
                <span class="mini-tag">时间规划</span>
                <span class="mini-tag">进度管理</span>
              </div>
            </div>
            <div class="card-arrow">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h3 class="section-title">快捷功能</h3>
        <div class="action-grid">
          <div class="action-item card" @click="quickSearch">
            <span class="action-icon">🔍</span>
            <span class="action-text">知识点搜索</span>
          </div>
          <div class="action-item card" @click="quickQA">
            <span class="action-icon">❓</span>
            <span class="action-text">快速提问</span>
          </div>
          <div class="action-item card" @click="viewProgress">
            <span class="action-icon">📈</span>
            <span class="action-text">学习进度</span>
          </div>
          <div class="action-item card" @click="viewNotes">
            <span class="action-icon">📝</span>
            <span class="action-text">学习笔记</span>
          </div>
        </div>
      </div>

      <div class="stats-section">
        <div class="stats-card card">
          <div class="stat-item">
            <span class="stat-number">128</span>
            <span class="stat-label">知识点</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-number">56</span>
            <span class="stat-label">已完成</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-number">12</span>
            <span class="stat-label">进行中</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goToExamAssistant = () => {
  router.push('/exam-assistant')
}

const goToTaskBreakdown = () => {
  router.push('/task-breakdown')
}

const quickSearch = () => {
  router.push('/exam-assistant?tab=search')
}

const quickQA = () => {
  router.push('/exam-assistant?tab=qa')
}

const viewProgress = () => {
  router.push('/task-breakdown?tab=progress')
}

const viewNotes = () => {
  router.push('/exam-assistant?tab=notes')
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF5F5 0%, #FFF9F9 50%, #FFF5F0 100%);
}

.header {
  padding: 40px 20px 30px;
  text-align: center;
}

.header-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo-wrapper {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, var(--primary-pink) 0%, var(--primary-pink-dark) 100%);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 30px rgba(245, 181, 197, 0.4);
  margin-bottom: 16px;
}

.logo-icon {
  font-size: 40px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 16px;
  color: var(--text-secondary);
}

.main-content {
  padding: 0 16px 100px;
}

.welcome-card {
  background: linear-gradient(135deg, var(--white) 0%, var(--skin-light) 100%);
  margin-bottom: 24px;
}

.welcome-text h2 {
  font-size: 20px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.welcome-text p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.features-preview {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.feature-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: var(--skin-base);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--text-primary);
}

.tag-icon {
  font-size: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.entry-section {
  margin-bottom: 28px;
}

.entry-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.entry-card {
  display: flex;
  align-items: center;
  padding: 20px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.entry-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, transparent 0%, rgba(245, 181, 197, 0.05) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.entry-card:hover::before {
  opacity: 1;
}

.card-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  flex-shrink: 0;
}

.card-icon-wrapper.pink {
  background: linear-gradient(135deg, var(--primary-pink-light) 0%, var(--primary-pink) 100%);
}

.card-icon-wrapper.orange {
  background: linear-gradient(135deg, #FFE5D0 0%, #FFCBA4 100%);
}

.card-icon {
  font-size: 28px;
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.card-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  line-height: 1.5;
}

.card-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.mini-tag {
  padding: 4px 10px;
  background: var(--skin-base);
  border-radius: 12px;
  font-size: 11px;
  color: var(--text-secondary);
}

.card-arrow {
  color: var(--text-light);
  flex-shrink: 0;
  margin-left: 12px;
  transition: transform 0.3s ease;
}

.entry-card:hover .card-arrow {
  transform: translateX(4px);
  color: var(--primary-pink);
}

.quick-actions {
  margin-bottom: 24px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 16px;
  cursor: pointer;
  text-align: center;
}

.action-icon {
  font-size: 32px;
  margin-bottom: 10px;
}

.action-text {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-card {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 24px 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-pink-dark);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: var(--skin-base);
}
</style>
