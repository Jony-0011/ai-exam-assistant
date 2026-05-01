const DOUBAO_API_KEY = 'ark-1f66288e-b613-4fb8-9500-dca9d9745cc3-1398a';
const DOUBAO_BASE_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
const DOUBAO_MODEL = 'doubao-seed-2-0-code-preview-260215';

let selectedType = 'exam';
let selectedTime = '1month';
let isLoading = false;
let uploadedFiles = [];

function markdownToHtml(text) {
  if (!text) return '';
  
  let html = text;
  
  // 处理LaTeX公式和框格式
  html = html.replace(/\\boxed\{(.+?)\}/g, '<span class="md-box">$1</span>');
  html = html.replace(/\$([^$]+?)\$/g, '<span class="md-math">$1</span>');
  
  // 处理分隔线（--- 或 ***）
  html = html.replace(/^[\s]*[-*]{3,}[\s]*$/gm, '<hr class="md-hr">');
  
  // 先处理无序列表（- 或 * 开头，支持前导空格）
  html = html.replace(/^\s*[-*]\s+(.+)$/gm, '<li class="md-li">$1</li>');
  
  // 处理有序列表（1.、2. 等，支持前导空格）
  html = html.replace(/^\s*\d+\.\s+(.+)$/gm, '<li class="md-li-num">$1</li>');
  
  // 处理所有标题（# 到 ######）
  html = html.replace(/^#{6}\s+(.+)$/gm, '<h6 class="md-h4">$1</h6>');
  html = html.replace(/^#{5}\s+(.+)$/gm, '<h5 class="md-h4">$1</h5>');
  html = html.replace(/^#{4}\s+(.+)$/gm, '<h4 class="md-h4">$1</h4>');
  html = html.replace(/^#{3}\s+(.+)$/gm, '<h3 class="md-h3">$1</h3>');
  html = html.replace(/^#{2}\s+(.+)$/gm, '<h2 class="md-h2">$1</h2>');
  html = html.replace(/^#\s+(.+)$/gm, '<h1 class="md-h2">$1</h1>');
  
  // 加粗
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="md-strong">$1</strong>');
  
  // 代码块
  html = html.replace(/```([\s\S]*?)```/g, '<pre class="md-code">$1</pre>');
  
  // 处理换行：连续两个换行变段落
  html = html.replace(/\n\n(?![<#])/g, '</p><p class="md-p">');
  
  // 单个换行变 <br>
  html = html.replace(/(?<!>)\n(?!<)/g, '<br>');
  
  // 确保有根元素
  if (!html.startsWith('<p') && !html.startsWith('<h') && !html.startsWith('<li') && !html.startsWith('<hr')) {
    html = '<p class="md-p">' + html + '</p>';
  }
  
  return html;
}

function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(page + '-page').classList.add('active');
  window.scrollTo(0, 0);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  
  document.querySelector(`.tab-item[data-tab="${tabId}"]`).classList.add('active');
  document.getElementById(tabId + '-tab').classList.add('active');
}

function selectType(btn, type) {
  document.querySelectorAll('.option-tag[data-type]').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  selectedType = type;
}

function selectTime(btn, time) {
  document.querySelectorAll('.option-tag[data-time]').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  selectedTime = time;
}

function useTemplate(name) {
  document.getElementById('goal-input').value = name;
}

async function callDoubaoAPI(prompt) {
  const body = {
    model: DOUBAO_MODEL,
    messages: [
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    max_tokens: 2048,
    stream: false
  };

  const response = await fetch(DOUBAO_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DOUBAO_API_KEY}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function addMessage(role, content, files = []) {
  const container = document.getElementById('chat-messages');
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  
  let filesHtml = '';
  if (files && files.length > 0) {
    filesHtml = '<div class="message-files">' + files.map(file => {
      if (file.type.startsWith('image/')) {
        return `<img src="${file.data}" alt="${file.name}" class="message-image" onclick="previewImage(this.src)">`;
      } else {
        const icon = getFileIcon(file.type);
        return `
          <div class="message-file">
            <span class="file-icon">${icon}</span>
            <span class="file-info">
              <span class="file-name">${file.name}</span>
              <span class="file-size">${formatFileSize(file.size)}</span>
            </span>
          </div>
        `;
      }
    }).join('') + '</div>';
  }
  
  let textHtml = '';
  if (content) {
    const formattedContent = markdownToHtml(content);
    textHtml = `<div class="message-text">${formattedContent}</div>`;
  }
  
  messageDiv.innerHTML = `
    <div class="message-avatar">${role === 'user' ? '👤' : '🤖'}</div>
    <div class="message-content">
      ${filesHtml}
      ${textHtml}
    </div>
  `;
  container.appendChild(messageDiv);
  container.scrollTop = container.scrollHeight;
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function previewImage(src) {
  const overlay = document.createElement('div');
  overlay.className = 'image-preview-overlay';
  overlay.innerHTML = `<img src="${src}" class="preview-large-image"><button class="close-preview" onclick="this.parentElement.remove()">×</button>`;
  overlay.onclick = function(e) {
    if (e.target === overlay) overlay.remove();
  };
  document.body.appendChild(overlay);
}

function showLoading() {
  const container = document.getElementById('chat-messages');
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'message assistant';
  loadingDiv.id = 'loading-message';
  loadingDiv.innerHTML = `
    <div class="message-avatar">🤖</div>
    <div class="message-content">
      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
  container.appendChild(loadingDiv);
  container.scrollTop = container.scrollHeight;
}

function hideLoading() {
  const loading = document.getElementById('loading-message');
  if (loading) loading.remove();
}

async function sendMessage() {
  const input = document.getElementById('user-input');
  const message = input.value.trim();
  
  if ((!message && uploadedFiles.length === 0) || isLoading) return;
  
  isLoading = true;
  input.value = '';
  
  let userContent = message;
  let imageFiles = uploadedFiles.filter(f => f.type.startsWith('image/'));
  let otherFiles = uploadedFiles.filter(f => !f.type.startsWith('image/'));
  
  if (imageFiles.length > 0) {
    userContent = imageFiles.map(img => ({
      type: 'image_url',
      image_url: {
        url: img.data
      }
    }));
    if (message) {
      userContent = [
        { type: 'text', text: message },
        ...userContent
      ];
    }
  }
  
  let fileInfo = uploadedFiles.map(f => `[${f.type.startsWith('image/') ? '图片' : '文件'}] ${f.name}`).join('\n');
  addMessage('user', message, uploadedFiles);
  showLoading();
  
  try {
    let systemPrompt = '你是一个专业的软考助手，帮助用户解答软件设计师、系统架构师等软考相关问题。请用清晰、专业的语言回答问题，必要时提供示例和代码。';
    if (uploadedFiles.length > 0) {
      systemPrompt += `\n用户上传了以下文件：\n${fileInfo}`;
      if (imageFiles.length > 0) {
        systemPrompt += '\n请仔细分析用户上传的图片内容，并结合问题进行回答。';
      }
      if (otherFiles.length > 0) {
        systemPrompt += '\n对于非图片文件，请根据文件名和类型推测文件内容，并结合问题进行回答。';
      }
    }
    
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent }
    ];
    
    const body = {
      model: DOUBAO_MODEL,
      messages: messages,
      temperature: 0.7,
      max_tokens: 2048,
      stream: false
    };

    const response = await fetch(DOUBAO_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DOUBAO_API_KEY}`
      },
      body: JSON.stringify(body)
    });

    hideLoading();
    clearFiles();

    if (response.ok) {
      const data = await response.json();
      addMessage('assistant', data.choices[0].message.content);
    } else {
      addMessage('assistant', '抱歉，服务暂时不可用，请稍后再试。');
    }
  } catch (error) {
    hideLoading();
    clearFiles();
    addMessage('assistant', '抱歉，服务暂时不可用，请稍后再试。');
  }
  
  isLoading = false;
}

function askQuestion(q) {
  document.getElementById('user-input').value = q;
  sendMessage();
}

function handleFileUpload(input) {
  const previewArea = document.getElementById('image-preview-area');
  const uploadHint = document.getElementById('upload-hint');
  const files = input.files;
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileData = {
      name: file.name,
      type: file.type,
      size: file.size
    };
    
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = function(e) {
        fileData.data = e.target.result;
        uploadedFiles.push(fileData);
        renderFilePreviews();
        if (uploadedFiles.length > 0 && uploadHint) {
          uploadHint.style.display = 'none';
        }
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = function(e) {
        fileData.data = e.target.result;
        uploadedFiles.push(fileData);
        renderFilePreviews();
        if (uploadedFiles.length > 0 && uploadHint) {
          uploadHint.style.display = 'none';
        }
      };
      reader.readAsDataURL(file);
    }
  }
  input.value = '';
}

function renderFilePreviews() {
  const previewArea = document.getElementById('image-preview-area');
  previewArea.innerHTML = uploadedFiles.map((file, index) => {
    if (file.type.startsWith('image/')) {
      return `
        <div class="file-preview-item image">
          <img src="${file.data}" alt="${file.name}">
          <button class="remove-file-btn" onclick="removeFile(${index})">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <div class="file-name">${file.name}</div>
        </div>
      `;
    } else {
      const icon = getFileIcon(file.type);
      return `
        <div class="file-preview-item">
          <div class="file-icon">${icon}</div>
          <button class="remove-file-btn" onclick="removeFile(${index})">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <div class="file-name">${file.name}</div>
        </div>
      `;
    }
  }).join('');
}

function getFileIcon(type) {
  if (type.includes('pdf')) return '📄';
  if (type.includes('word') || type.includes('document')) return '📝';
  if (type.includes('excel') || type.includes('spreadsheet')) return '📊';
  if (type.includes('powerpoint') || type.includes('presentation')) return '📽️';
  if (type.includes('zip') || type.includes('rar') || type.includes('compressed')) return '📦';
  if (type.includes('text')) return '📃';
  if (type.includes('audio')) return '🎵';
  if (type.includes('video')) return '🎬';
  return '📎';
}

function removeFile(index) {
  const uploadHint = document.getElementById('upload-hint');
  uploadedFiles.splice(index, 1);
  renderFilePreviews();
  if (uploadedFiles.length === 0 && uploadHint) {
    uploadHint.style.display = 'flex';
  }
}

function clearFiles() {
  const uploadHint = document.getElementById('upload-hint');
  const previewArea = document.getElementById('image-preview-area');
  uploadedFiles = [];
  
  // 确保预览区域被清空
  if (previewArea) {
    previewArea.innerHTML = '';
  }
  
  renderFilePreviews();
  if (uploadHint) {
    uploadHint.style.display = 'flex';
  }
}

async function searchKnowledge() {
  const keyword = document.getElementById('knowledge-search-input').value.trim();
  if (!keyword) return;
  
  const resultsDiv = document.getElementById('knowledge-search-results');
  resultsDiv.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
  
  try {
    const prompt = `请搜索并整理关于"${keyword}"的知识点，包括：
1. 核心概念定义
2. 重点内容
3. 常见考点
4. 相关例题或案例

请用结构化的方式呈现，便于学习理解。`;

    const response = await callDoubaoAPI(prompt);
    const formattedResponse = markdownToHtml(response);
    
    resultsDiv.innerHTML = `
      <h3 class="section-title">搜索结果</h3>
      <div class="result-item card">
        <h4 class="result-title">${keyword} - 知识点详解</h4>
        <div class="result-desc">${formattedResponse}</div>
        <div class="result-meta">
          <span class="meta-tag">软考知识</span>
        </div>
      </div>
    `;
  } catch (error) {
    resultsDiv.innerHTML = '<p style="color: var(--text-secondary);">搜索失败，请稍后再试。</p>';
  }
}

function searchTopic(topic) {
  document.getElementById('knowledge-search-input').value = topic;
  searchKnowledge();
}

async function breakdownTask() {
  const goal = document.getElementById('task-goal').value.trim();
  if (!goal || isLoading) return;
  
  isLoading = true;
  const btn = document.getElementById('breakdown-btn');
  btn.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
  btn.disabled = true;
  
  try {
    const prompt = `请将以下学习目标拆解为详细的学习计划，包含多个阶段，每个阶段包含具体任务。
目标：${goal}

请按照以下格式输出：
阶段一：标题
- 描述
- 时长
- 任务列表

请确保任务具体可执行。`;

    const response = await callDoubaoAPI(prompt);
    
    const tasksDiv = document.getElementById('broken-tasks');
    const formattedResponse = markdownToHtml(response);
    tasksDiv.innerHTML = `
      <h4 class="section-title">拆解结果</h4>
      <div class="phase-card card">
        <h4 class="card-subtitle">学习计划</h4>
        <div class="message-text" style="background: var(--skin-light); border-radius: var(--radius-md); padding: 16px;">
          ${formattedResponse}
        </div>
      </div>
    `;
  } catch (error) {
    document.getElementById('broken-tasks').innerHTML = '<p style="color: var(--text-secondary);">拆解失败，请稍后再试。</p>';
  }
  
  btn.innerHTML = '开始拆解';
  btn.disabled = false;
  isLoading = false;
}

async function startBreakdown() {
  const goal = document.getElementById('goal-input').value.trim();
  if (!goal || isLoading) return;
  
  isLoading = true;
  const btn = document.getElementById('main-breakdown-btn');
  btn.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
  btn.disabled = true;
  
  try {
    const typeNames = { exam: '考试备考', skill: '技能学习', project: '项目实战' };
    const timeNames = { '1week': '1周', '1month': '1个月', '3months': '3个月' };
    
    const prompt = `请将以下学习目标拆解为详细的学习计划，包含多个阶段，每个阶段包含具体任务。
目标：${goal}
类型：${typeNames[selectedType]}
时间：${timeNames[selectedTime]}

请按照以下格式输出：
阶段一：标题
- 描述
- 时长
- 任务列表

请确保任务具体可执行，时间分配合理。`;

    const response = await callDoubaoAPI(prompt);
    
    const resultDiv = document.getElementById('breakdown-result');
    const formattedResponse = markdownToHtml(response);
    resultDiv.innerHTML = `
      <div class="result-header">
        <h3 class="section-title">📋 拆解结果</h3>
      </div>
      <div class="phase-card card">
        <h4 class="card-subtitle">学习计划</h4>
        <div class="message-text" style="background: var(--skin-light); border-radius: var(--radius-md); padding: 16px;">
          ${formattedResponse}
        </div>
      </div>
      <div class="ai-tips card">
        <h4 class="tips-title">💡 AI 学习建议</h4>
        <div class="tips-content">
          <p>建议每天保持2-3小时的学习时间</p>
          <p>学习过程中多做笔记，便于后期复习</p>
          <p>遇到不懂的知识点及时查阅资料或提问</p>
          <p>保持良好的作息，避免疲劳学习</p>
        </div>
      </div>
    `;
  } catch (error) {
    document.getElementById('breakdown-result').innerHTML = '<p style="color: var(--text-secondary);">拆解失败，请稍后再试。</p>';
  }
  
  btn.innerHTML = '✨ 开始智能拆解';
  btn.disabled = false;
  isLoading = false;
}

document.getElementById('user-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

document.getElementById('knowledge-search-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    searchKnowledge();
  }
});

document.getElementById('user-input').addEventListener('paste', function(e) {
  const items = e.clipboardData.items;
  let imageCount = 0;
  
  for (let i = 0; i < items.length; i++) {
    if (items[i].type.indexOf('image') !== -1) {
      const file = items[i].getAsFile();
      if (file) {
        const fileData = {
          name: `粘贴图片_${Date.now()}_${imageCount + 1}.png`,
          type: file.type || 'image/png',
          size: file.size
        };
        
        const reader = new FileReader();
        reader.onload = function(event) {
          fileData.data = event.target.result;
          uploadedFiles.push(fileData);
          renderFilePreviews();
          
          const uploadHint = document.getElementById('upload-hint');
          if (uploadedFiles.length > 0 && uploadHint) {
            uploadHint.style.display = 'none';
          }
        };
        reader.readAsDataURL(file);
        imageCount++;
      }
    }
  }
});

// 学习笔记功能
let notes = [
  { id: 0, title: '软件设计师考试重点总结', category: 'exam', content: '数据结构是软考的重点，尤其是树和图的遍历算法，包括二叉树的前序、中序、后序遍历，以及图的深度优先和广度优先搜索。这些内容在上午选择题和下午案例分析中都会出现。', date: '2024-05-01' },
  { id: 1, title: 'JavaScript 闭包详解', category: 'skill', content: '闭包是指有权访问另一个函数作用域中变量的函数。创建闭包的常见方式是在一个函数内部创建另一个函数。闭包可以用于创建私有变量、模块化代码等。', date: '2024-04-30' },
  { id: 2, title: '数据库设计原则', category: 'exam', content: '数据库设计需要遵循三大范式，确保数据的完整性和一致性。第一范式要求列不可再分，第二范式要求非主键列完全依赖主键，第三范式要求非主键列之间不存在传递依赖。', date: '2024-04-28' }
];

let editingNoteId = null;

function showAddNoteModal(noteId = null) {
  const modal = document.getElementById('note-modal');
  const modalTitle = document.getElementById('modal-title');
  const titleInput = document.getElementById('note-title-input');
  const contentInput = document.getElementById('note-content-input');
  
  if (noteId !== null) {
    const note = notes.find(n => n.id === noteId);
    if (note) {
      modalTitle.textContent = '编辑笔记';
      titleInput.value = note.title;
      contentInput.value = note.content;
      document.querySelector('.category-option.active').classList.remove('active');
      document.querySelector(`.category-option[data-category="${note.category}"]`).classList.add('active');
      editingNoteId = noteId;
    }
  } else {
    modalTitle.textContent = '添加笔记';
    titleInput.value = '';
    contentInput.value = '';
    document.querySelector('.category-option.active').classList.remove('active');
    document.querySelector('.category-option[data-category="exam"]').classList.add('active');
    editingNoteId = null;
  }
  
  modal.classList.add('active');
}

function closeNoteModal() {
  const modal = document.getElementById('note-modal');
  modal.classList.remove('active');
}

function saveNote() {
  const title = document.getElementById('note-title-input').value.trim();
  const content = document.getElementById('note-content-input').value.trim();
  const category = document.querySelector('.category-option.active').dataset.category;
  
  if (!title || !content) {
    alert('请填写完整的笔记信息');
    return;
  }
  
  if (editingNoteId !== null) {
    const index = notes.findIndex(n => n.id === editingNoteId);
    if (index !== -1) {
      notes[index] = {
        ...notes[index],
        title,
        content,
        category
      };
    }
  } else {
    const newNote = {
      id: Date.now(),
      title,
      content,
      category,
      date: new Date().toISOString().split('T')[0]
    };
    notes.unshift(newNote);
  }
  
  renderNotes();
  closeNoteModal();
}

function deleteNote(index) {
  if (confirm('确定要删除这条笔记吗？')) {
    notes.splice(index, 1);
    renderNotes();
  }
}

function editNote(index) {
  showAddNoteModal(notes[index].id);
}

function filterNotes(filter) {
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`.filter-btn[data-filter="${filter}"]`).classList.add('active');
  
  const noteCards = document.querySelectorAll('.note-card');
  noteCards.forEach((card, index) => {
    const note = notes[index];
    if (filter === 'all' || note.category === filter) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

function renderNotes() {
  const notesList = document.getElementById('notes-list');
  notesList.innerHTML = notes.map((note, index) => `
    <div class="note-card card">
      <div class="note-header">
        <span class="note-category ${note.category}">${note.category === 'exam' ? '考试笔记' : '技能笔记'}</span>
        <span class="note-date">${note.date}</span>
      </div>
      <h3 class="note-title">${note.title}</h3>
      <p class="note-content">${note.content}</p>
      <div class="note-footer">
        <button class="note-action" onclick="editNote(${index})">编辑</button>
        <button class="note-action delete" onclick="deleteNote(${index})">删除</button>
      </div>
    </div>
  `).join('');
}

document.querySelectorAll('.category-option').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.category-option').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
  });
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    filterNotes(this.dataset.filter);
  });
});

document.getElementById('note-modal').addEventListener('click', function(e) {
  if (e.target === this) {
    closeNoteModal();
  }
});

// 学习进度功能
let totalDays = 15;
let totalHours = 32;
let completedTasks = 8;
let weeklyHours = [2.5, 3.5, 1.9, 3.0, 3.2, 2.1, 1.4];

function showAddProgressModal() {
  const modal = document.getElementById('progress-modal');
  const recordTab = document.getElementById('record-tab');
  const taskTab = document.getElementById('task-tab');
  const saveBtn = document.getElementById('progress-save-btn');
  
  recordTab.classList.add('active');
  taskTab.classList.remove('active');
  document.querySelector('.small-tabs .tab-item.active').classList.remove('active');
  document.querySelector('.small-tabs .tab-item[data-tab="record"]').classList.add('active');
  
  saveBtn.textContent = '保存';
  saveBtn.onclick = saveProgress;
  
  modal.classList.add('active');
}

function switchProgressTab(tabId) {
  const recordTab = document.getElementById('record-tab');
  const taskTab = document.getElementById('task-tab');
  const saveBtn = document.getElementById('progress-save-btn');
  
  document.querySelectorAll('.small-tabs .tab-item').forEach(t => t.classList.remove('active'));
  document.querySelector(`.small-tabs .tab-item[data-tab="${tabId}"]`).classList.add('active');
  
  if (tabId === 'record') {
    recordTab.classList.add('active');
    taskTab.classList.remove('active');
    saveBtn.textContent = '保存';
    saveBtn.onclick = saveProgress;
  } else {
    recordTab.classList.remove('active');
    taskTab.classList.add('active');
    saveBtn.textContent = '添加任务';
    saveBtn.onclick = addTask;
  }
}

function addTask() {
  const taskName = document.getElementById('task-name-input').value.trim();
  
  if (!taskName) {
    alert('请输入任务名称');
    return;
  }
  
  const taskList = document.getElementById('task-list');
  const newTask = document.createElement('div');
  newTask.className = 'task-item';
  newTask.innerHTML = `
    <input type="checkbox" class="task-checkbox" onchange="toggleTask(this)">
    <span class="task-text">${taskName}</span>
    <button class="task-delete" onclick="deleteTask(this)">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zm2-6h4v2H8v-2zm8 0h-4v2h8v-2zm0-6H8V5h8v2z" fill="currentColor"/>
      </svg>
    </button>
  `;
  
  taskList.appendChild(newTask);
  document.getElementById('task-name-input').value = '';
  closeProgressModal();
}

function closeProgressModal() {
  const modal = document.getElementById('progress-modal');
  modal.classList.remove('active');
}

function saveProgress() {
  const hours = document.getElementById('progress-hours-input').value;
  const content = document.getElementById('progress-content-input').value.trim();
  
  if (!hours) {
    alert('请填写学习时长');
    return;
  }
  
  totalHours += parseFloat(hours) / 60;
  totalDays++;
  
  const today = new Date().getDay();
  weeklyHours[today === 0 ? 6 : today - 1] += parseFloat(hours) / 60;
  
  updateStats();
  closeProgressModal();
  
  document.getElementById('progress-hours-input').value = '';
  document.getElementById('progress-content-input').value = '';
}

function updateStats() {
  const overviewItems = document.querySelectorAll('.overview-item');
  if (overviewItems[0]) {
    overviewItems[0].querySelector('.overview-number').textContent = totalDays;
  }
  if (overviewItems[1]) {
    overviewItems[1].querySelector('.overview-number').textContent = Math.round(totalHours * 10) / 10;
  }
  
  const maxHour = Math.max(...weeklyHours);
  const dayFills = document.querySelectorAll('.day-fill');
  const dayHours = document.querySelectorAll('.day-hours');
  
  weeklyHours.forEach((hour, index) => {
    if (dayFills[index]) {
      const percentage = (hour / maxHour) * 100;
      dayFills[index].style.height = `${Math.min(percentage, 100)}%`;
    }
    if (dayHours[index]) {
      dayHours[index].textContent = `${Math.round(hour * 10) / 10}h`;
    }
  });
}

function toggleTask(checkbox) {
  const taskItem = checkbox.closest('.task-item');
  if (checkbox.checked) {
    completedTasks++;
    taskItem.style.opacity = '0.6';
  } else {
    completedTasks--;
    taskItem.style.opacity = '1';
  }
  
  const overviewItems = document.querySelectorAll('.overview-item');
  if (overviewItems[2]) {
    overviewItems[2].querySelector('.overview-number').textContent = completedTasks;
  }
}

function deleteTask(btn) {
  const taskItem = btn.closest('.task-item');
  if (taskItem.querySelector('.task-checkbox:checked')) {
    completedTasks--;
    const overviewItems = document.querySelectorAll('.overview-item');
    if (overviewItems[2]) {
      overviewItems[2].querySelector('.overview-number').textContent = completedTasks;
    }
  }
  taskItem.remove();
}

document.getElementById('progress-modal').addEventListener('click', function(e) {
  if (e.target === this) {
    closeProgressModal();
  }
});
