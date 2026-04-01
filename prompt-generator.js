/**
 * 儿童识字小报提示词生成器
 * 基于 ai-docs/prompt.md 模板
 */

// 场景词汇库
const VOCABULARY_DB = {
  '超市': {
    core: ['shōu yín yuán 收银员', 'huò jià 货架', 'gòu wù chē 购物车', 'shōu yín tái 收银台'],
    items: ['píng guǒ 苹果', 'niú nǎi 牛奶', 'miàn bāo 面包', 'táng 糖', 'bǐng gān 饼干', 'shuǐ guǒ 水果', 'jī dàn 鸡蛋', 'bái cài 白菜'],
    env: ['chū kǒu 出口', 'rù kǒu 入口', 'jià qián biāo 价签', 'zhé kòu 折扣', 'gōng zuò rén yuán 工作人员']
  },
  '医院': {
    core: ['yī shēng 医生', 'hù shi 护士', 'bìng chuáng 病床', 'tī wēn jì 体温计'],
    items: ['yào 药', 'bǐng 绷带', 'kǒu zhào 口罩', 'shuǐ guǒ 水果', 'xiān huā 鲜花', 'bào zhǐ 报纸', 'zhěn liáo 诊疗'],
    env: ['mén zhěn 门诊', 'zhù yuàn 住院', 'guà hào 挂号', 'jí zhěn 急诊', 'dēng 灯', 'qiáng 墙']
  },
  '公园': {
    core: ['cháng dēng 长凳', 'xiá dào 侠道', 'cǎo píng 草坪', 'huā 花'],
    items: ['qiān niú huā 牵牛花', 'mù dēng 木凳', 'lā jī xiǎng 垃圾箱', 'qì qiú 气球', 'miàn bāo 面包', 'niǎo 鸟', 'yú 鱼'],
    env: ['shù 树', 'hú dié 蝴蝶', 'mào shān 冒山', 'pēn shuǐ 喷水', 'lù dēng 路灯']
  },
  '学校': {
    core: ['lǎo shī 老师', 'hēi bǎn 黑板', 'kè zhuō 课桌', 'kōng tiáo 空调'],
    items: ['shū bāo 书包', 'bǐ 笔', 'bǐ jì běn 笔记本', 'qiān bǐ 铅笔', 'xiàng pí 橡皮', 'chǐ zi 尺子', ' tú shū 图书'],
    env: ['cāo chǎng 操场', 'tī zi 梯子', 'mén 门', 'chuāng 窗', 'guó qí 国旗']
  },
  '餐厅': {
    core: ['fú wù yuán 服务员', 'cān zhuō 餐桌', 'cān yǐ 餐椅', 'cān dān 餐单'],
    items: ['mǐ fàn 米饭', 'miàn tiáo 面条', 'páo tuó 馒头', 'jiǎo zi 饺子', 'tāng 汤', 'shuǐ 水', 'chá 茶', 'kā fēi 咖啡'],
    env: ['chú fáng 厨房', 'shōu yín tái 收银台', 'mén 门', 'dēng 灯', 'huā 花']
  },
  '图书馆': {
    core: [' tú shū guǎn 图书馆', 'shū jià 书架', 'dú zhě 读者', 'gōng zuò yuán 工作人员'],
    items: ['shū 书', 'zá zhì 杂志', 'bào zhǐ 报纸', 'bǐ 笔', 'zhǐ 纸', 'kā fēi 咖啡'],
    env: ['zhuō zi 桌子', 'yǐ zi 椅子', 'dēng 灯', 'lǎo shū guǎn 老师', 'mén 门']
  },
  '动物园': {
    core: ['dòng wù 动物', 'mén piào 门票', 'dǎo yóu 导游', 'wéi shēng yuán 卫生员'],
    items: ['hóu zi 猴子', 'dà xiàng 大象', 'shī zi 狮子', 'cháng jǐng lù 长颈鹿', 'tù zi 兔子', 'hǎi tún 海豚', 'kǒng què 孔雀'],
    env: ['mén 门', 'zhǎn lǎn pái 展览牌', 'chē 位', 'lù 鹿', 'shù 树']
  },
  '家庭': {
    core: ['bà ba 爸爸', 'mā ma 妈妈', 'hái zi 孩子', 'zhuō zi 桌子'],
    items: ['chōu ti 抽屉', 'diàn shì 电视', 'shā fā 沙发', 'bīng xiāng 冰箱', 'xǐ yī jī 洗衣机', 'kōng tiáo 空调', 'dēng 灯'],
    env: ['mén 门', 'chuāng 窗', 'qiáng 墙', 'dì bǎn 地板', 'lóu tī 楼梯']
  }
};

// 默认词汇（当主题不在词库里时使用）
const DEFAULT_VOCAB = {
  core: ['rén wù 人物', 'wù pǐn 物品', 'huán jìng 环境'],
  items: ['dōng xi 东西', 'qí tā 其他'],
  env: ['qiáng 墙', 'dēng 灯', 'mén 门']
};

/**
 * 获取场景词汇
 */
function getVocab(theme) {
  return VOCABULARY_DB[theme] || DEFAULT_VOCAB;
}

/**
 * 生成提示词
 * @param {string} theme - 主题/场景
 * @param {string} title - 小报标题
 * @returns {string}
 */
function generatePrompt(theme, title) {
  const vocab = getVocab(theme);

  const coreList = vocab.core.join(', ');
  const itemsList = vocab.items.join(', ');
  const envList = vocab.env.join(', ');

  return `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子 认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1.  **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单（Generated Content）

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${coreList}

**2. 常见物品/工具：**
${itemsList}

**3. 环境与装饰：**
${envList}

*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;
}
