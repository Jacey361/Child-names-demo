/**
 * Kie AI Nano Banana Pro API 封装
 */

const API_BASE = 'https://api.kie.ai/api/v1';

/**
 * 创建图像生成任务
 * @param {string} prompt - 提示词
 * @param {string} apiKey - API Key
 * @param {string} [aspectRatio='2:3'] - 宽高比（竖版小报用 2:3）
 * @returns {Promise<{taskId: string}>}
 */
async function createTask(prompt, apiKey, aspectRatio = '2:3') {
  const response = await fetch(`${API_BASE}/jobs/createTask`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'nano-banana-pro',
      input: {
        prompt,
        image_input: [],
        aspect_ratio: aspectRatio,
        resolution: '2K',
        output_format: 'png'
      }
    })
  });

  const data = await response.json();

  if (data.code !== 200) {
    throw new Error(data.msg || '创建任务失败');
  }

  return { taskId: data.data.taskId };
}

/**
 * 查询任务状态
 * @param {string} taskId - 任务ID
 * @param {string} apiKey - API Key
 * @returns {Promise<{state: string, resultUrl: string|null, failMsg: string|null}>}
 */
async function queryTask(taskId, apiKey) {
  const response = await fetch(`${API_BASE}/jobs/recordInfo?taskId=${taskId}`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`
    }
  });

  const data = await response.json();

  if (data.code !== 200) {
    throw new Error(data.msg || '查询任务失败');
  }

  const result = data.data;
  let resultUrl = null;

  if (result.state === 'success' && result.resultJson) {
    try {
      const parsed = JSON.parse(result.resultJson);
      resultUrl = parsed.resultUrls?.[0] || null;
    } catch (e) {
      // ignore parse error
    }
  }

  return {
    state: result.state,
    resultUrl,
    failMsg: result.failMsg
  };
}

/**
 * 轮询等待任务完成
 * @param {string} taskId - 任务ID
 * @param {string} apiKey - API Key
 * @param {function} onProgress - 进度回调 (status: string) => void
 * @param {number} [interval=3000] - 轮询间隔 ms
 * @param {number} [maxAttempts=60] - 最大轮询次数
 * @returns {Promise<string>} resultUrl
 */
async function waitForTask(taskId, apiKey, onProgress, interval = 3000, maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    const { state, resultUrl, failMsg } = await queryTask(taskId, apiKey);

    if (state === 'success') {
      onProgress('生成成功！');
      return resultUrl;
    }

    if (state === 'fail') {
      throw new Error(failMsg || '生成失败');
    }

    onProgress(`生成中... (${i + 1}/${maxAttempts})`);
    await new Promise(r => setTimeout(r, interval));
  }

  throw new Error('生成超时，请稍后重试');
}
