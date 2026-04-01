/**
 * 儿童识字小报生成器 - 主逻辑
 */

// DOM 元素
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');

const themeInput = document.getElementById('theme');
const titleInput = document.getElementById('title');
const promptPreview = document.getElementById('promptPreview');
const apiKeyInput = document.getElementById('apiKey');

const generateBtn = document.getElementById('generateBtn');
const regenerateBtn = document.getElementById('regenerateBtn');
const generateImageBtn = document.getElementById('generateImageBtn');
const restartBtn = document.getElementById('restartBtn');

const statusEl = document.getElementById('status');
const imageContainer = document.getElementById('imageContainer');
const resultImage = document.getElementById('resultImage');
const downloadLink = document.getElementById('downloadLink');

let currentTheme = '';
let currentTitle = '';

// 获取 API Key
function getApiKey() {
  return apiKeyInput.value.trim();
}

// 显示状态
function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = 'status ' + type;
}

// 切换步骤
function showStep(n) {
  step1.style.display = n === 1 ? 'block' : 'none';
  step2.style.display = n === 2 ? 'block' : 'none';
  step3.style.display = n === 3 ? 'block' : 'none';
}

// 生成提示词按钮
generateBtn.addEventListener('click', () => {
  const theme = themeInput.value.trim();
  const title = titleInput.value.trim();

  if (!theme) {
    alert('请输入主题/场景');
    themeInput.focus();
    return;
  }

  if (!title) {
    alert('请输入小报标题');
    titleInput.focus();
    return;
  }

  currentTheme = theme;
  currentTitle = title;

  const prompt = generatePrompt(theme, title);
  promptPreview.value = prompt;

  showStep(2);
});

// 重新生成按钮
regenerateBtn.addEventListener('click', () => {
  const prompt = generatePrompt(currentTheme, currentTitle);
  promptPreview.value = prompt;
});

// 生成图片按钮
generateImageBtn.addEventListener('click', async () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    alert('请输入 API Key');
    apiKeyInput.focus();
    return;
  }

  const prompt = promptPreview.value.trim();
  if (!prompt) {
    alert('提示词为空');
    return;
  }

  // 禁用按钮
  generateImageBtn.disabled = true;
  regenerateBtn.disabled = true;
  showStep(3);
  showStatus('正在创建任务...', 'loading');
  imageContainer.style.display = 'none';

  try {
    // 创建任务
    const { taskId } = await createTask(prompt, apiKey);

    // 轮询等待结果
    const resultUrl = await waitForTask(taskId, apiKey, (msg) => {
      showStatus(msg, 'loading');
    });

    // 显示结果
    showStatus('生成成功！', 'success');
    resultImage.src = resultUrl;
    downloadLink.href = resultUrl;
    downloadLink.download = `识字小报_${currentTitle}_${Date.now()}.png`;
    imageContainer.style.display = 'block';

  } catch (err) {
    showStatus('错误: ' + err.message, 'error');
  } finally {
    generateImageBtn.disabled = false;
    regenerateBtn.disabled = false;
  }
});

// 重新开始
restartBtn.addEventListener('click', () => {
  themeInput.value = '';
  titleInput.value = '';
  promptPreview.value = '';
  resultImage.src = '';
  showStatus('', '');
  imageContainer.style.display = 'none';
  showStep(1);
});
