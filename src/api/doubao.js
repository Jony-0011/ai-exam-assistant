const DOUBAO_API_KEY = 'ark-1f66288e-b613-4fb8-9500-dca9d9745cc3-1398a';
const DOUBAO_BASE_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
const DOUBAO_MODEL = 'doubao-seed-2-0-code-preview-260215';

export async function callDoubaoAPI(prompt, options = {}) {
  const body = {
    model: options.model || DOUBAO_MODEL,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: options.temperature || 0.7,
    max_tokens: options.maxTokens || 2048,
    stream: false
  };

  try {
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
    return data;
  } catch (error) {
    console.error('豆包API调用失败:', error);
    throw error;
  }
}

export async function chatWithDoubao(message, context = '') {
  const systemPrompt = `你是一个专业的软考助手，帮助用户解答软件设计师、系统架构师等软考相关问题。
请用清晰、专业的语言回答问题，必要时提供示例和代码。
${context ? `\n上下文信息：\n${context}` : ''}`;

  const body = {
    model: DOUBAO_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ],
    temperature: 0.7,
    max_tokens: 2048,
    stream: false
  };

  try {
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
  } catch (error) {
    console.error('聊天请求失败:', error);
    return '抱歉，服务暂时不可用，请稍后再试。';
  }
}

export async function breakdownGoal(goal, type, duration) {
  const prompt = `请将以下学习目标拆解为详细的学习计划：

目标：${goal}
类型：${type}
时间范围：${duration}

请按照以下格式输出：
1. 分阶段规划（每个阶段包含：标题、描述、时长）
2. 每个阶段的具体任务列表
3. 学习建议和注意事项

确保任务具体可执行，时间分配合理。`;

  try {
    const response = await callDoubaoAPI(prompt);
    return response.choices[0].message.content;
  } catch (error) {
    console.error('任务拆解失败:', error);
    return null;
  }
}

export async function searchKnowledge(keyword) {
  const prompt = `请搜索并整理关于"${keyword}"的知识点，包括：
1. 核心概念定义
2. 重点内容
3. 常见考点
4. 相关例题或案例

请用结构化的方式呈现，便于学习理解。`;

  try {
    const response = await callDoubaoAPI(prompt);
    return response.choices[0].message.content;
  } catch (error) {
    console.error('知识搜索失败:', error);
    return null;
  }
}

export async function analyzeQuestion(question) {
  const prompt = `请分析以下软考相关问题的解题思路：

${question}

请提供：
1. 题目分析
2. 考查知识点
3. 解题步骤
4. 答案解析`;

  try {
    const response = await callDoubaoAPI(prompt);
    return response.choices[0].message.content;
  } catch (error) {
    console.error('题目分析失败:', error);
    return null;
  }
}
