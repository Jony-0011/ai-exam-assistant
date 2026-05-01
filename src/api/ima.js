const IMA_CLIENT_ID = '1c9df32e19e95a74bccfe462465588f0';
const IMA_API_KEY = 'Z0i1OszEi7RNRs5S7O8OIrsE9RYvhA3J9lR2o7EdgT313TZT05UCXQzrzxixgBVpz1i3ykPDIQ==';
const IMA_BASE_URL = 'https://ima.qq.com/api';

export async function searchIMAKnowledge(query) {
  try {
    const response = await fetch(`${IMA_BASE_URL}/knowledge-base/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-ID': IMA_CLIENT_ID,
        'X-API-Key': IMA_API_KEY
      },
      body: JSON.stringify({
        query: query,
        limit: 10
      })
    });

    if (!response.ok) {
      throw new Error(`IMA API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('IMA知识库搜索失败:', error);
    return null;
  }
}

export async function getIMANotes(folder = '') {
  try {
    const response = await fetch(`${IMA_BASE_URL}/notes/list`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-ID': IMA_CLIENT_ID,
        'X-API-Key': IMA_API_KEY
      },
      body: JSON.stringify({
        folder: folder,
        limit: 20
      })
    });

    if (!response.ok) {
      throw new Error(`IMA API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('获取IMA笔记失败:', error);
    return null;
  }
}

export async function createIMANote(title, content, folder = '软考学习') {
  try {
    const response = await fetch(`${IMA_BASE_URL}/notes/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-ID': IMA_CLIENT_ID,
        'X-API-Key': IMA_API_KEY
      },
      body: JSON.stringify({
        title: title,
        content: content,
        folder: folder
      })
    });

    if (!response.ok) {
      throw new Error(`IMA API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('创建IMA笔记失败:', error);
    return null;
  }
}

export async function appendToIMANote(noteId, content) {
  try {
    const response = await fetch(`${IMA_BASE_URL}/notes/append`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-ID': IMA_CLIENT_ID,
        'X-API-Key': IMA_API_KEY
      },
      body: JSON.stringify({
        note_id: noteId,
        content: content
      })
    });

    if (!response.ok) {
      throw new Error(`IMA API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('追加IMA笔记失败:', error);
    return null;
  }
}

export async function uploadToIMAKnowledgeBase(file, folder = '软考资料') {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await fetch(`${IMA_BASE_URL}/knowledge-base/upload`, {
      method: 'POST',
      headers: {
        'X-Client-ID': IMA_CLIENT_ID,
        'X-API-Key': IMA_API_KEY
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error(`IMA API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('上传到IMA知识库失败:', error);
    return null;
  }
}

export async function addWebLinkToIMA(url, title, folder = '软考资料') {
  try {
    const response = await fetch(`${IMA_BASE_URL}/knowledge-base/add-link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-ID': IMA_CLIENT_ID,
        'X-API-Key': IMA_API_KEY
      },
      body: JSON.stringify({
        url: url,
        title: title,
        folder: folder
      })
    });

    if (!response.ok) {
      throw new Error(`IMA API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('添加网页链接到IMA失败:', error);
    return null;
  }
}
