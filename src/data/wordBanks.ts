import type { Difficulty, WordQuestion } from '../game/types';

export const BUILT_IN_BANKS: Record<Difficulty, WordQuestion[]> = {
  easy: makeBank('easy', [
    ['apple', '苹果'], ['banana', '香蕉'], ['orange', '橙子'], ['grape', '葡萄'], ['pear', '梨'],
    ['peach', '桃子'], ['lemon', '柠檬'], ['melon', '甜瓜'], ['bread', '面包'], ['milk', '牛奶'],
    ['water', '水'], ['rice', '米饭'], ['egg', '鸡蛋'], ['fish', '鱼'], ['chicken', '鸡肉'],
    ['cake', '蛋糕'], ['candy', '糖果'], ['soup', '汤'], ['salt', '盐'], ['sugar', '糖'],
    ['cat', '猫'], ['dog', '狗'], ['bird', '鸟'], ['duck', '鸭子'], ['cow', '奶牛'],
    ['horse', '马'], ['sheep', '绵羊'], ['pig', '猪'], ['rabbit', '兔子'], ['tiger', '老虎'],
    ['lion', '狮子'], ['bear', '熊'], ['monkey', '猴子'], ['panda', '熊猫'], ['goat', '山羊'],
    ['book', '书'], ['pen', '钢笔'], ['pencil', '铅笔'], ['bag', '书包'], ['desk', '课桌'],
    ['chair', '椅子'], ['ruler', '尺子'], ['paper', '纸'], ['map', '地图'], ['clock', '时钟'],
    ['school', '学校'], ['class', '班级'], ['teacher', '老师'], ['student', '学生'], ['friend', '朋友'],
    ['home', '家'], ['room', '房间'], ['door', '门'], ['window', '窗户'], ['bed', '床'],
    ['table', '桌子'], ['lamp', '台灯'], ['cup', '杯子'], ['plate', '盘子'], ['spoon', '勺子'],
    ['sun', '太阳'], ['moon', '月亮'], ['star', '星星'], ['sky', '天空'], ['cloud', '云'],
    ['rain', '雨'], ['snow', '雪'], ['wind', '风'], ['tree', '树'], ['flower', '花'],
    ['grass', '草'], ['river', '河流'], ['lake', '湖'], ['sea', '海'], ['hill', '小山'],
    ['red', '红色'], ['blue', '蓝色'], ['green', '绿色'], ['yellow', '黄色'], ['black', '黑色'],
    ['white', '白色'], ['one', '一'], ['two', '二'], ['three', '三'], ['four', '四'],
    ['five', '五'], ['six', '六'], ['seven', '七'], ['eight', '八'], ['nine', '九'],
    ['ten', '十'], ['run', '跑'], ['jump', '跳'], ['swim', '游泳'], ['read', '阅读'],
    ['write', '写'], ['sing', '唱歌'], ['draw', '画画'], ['play', '玩'], ['sleep', '睡觉'],
  ]),
  medium: makeBank('medium', [
    ['ability', '能力'], ['absent', '缺席的'], ['accept', '接受'], ['accident', '事故'], ['active', '活跃的'],
    ['address', '地址'], ['advice', '建议'], ['airport', '机场'], ['ancient', '古代的'], ['answer', '回答'],
    ['appear', '出现'], ['arrive', '到达'], ['article', '文章'], ['autumn', '秋天'], ['basket', '篮子'],
    ['believe', '相信'], ['borrow', '借入'], ['bottle', '瓶子'], ['brave', '勇敢的'], ['bridge', '桥'],
    ['bright', '明亮的'], ['building', '建筑物'], ['camera', '相机'], ['careful', '小心的'], ['center', '中心'],
    ['chance', '机会'], ['change', '改变'], ['choose', '选择'], ['collect', '收集'], ['college', '学院'],
    ['common', '普通的'], ['company', '公司'], ['compare', '比较'], ['complete', '完成'], ['control', '控制'],
    ['culture', '文化'], ['danger', '危险'], ['decide', '决定'], ['degree', '程度'], ['delicious', '美味的'],
    ['describe', '描述'], ['develop', '发展'], ['different', '不同的'], ['difficult', '困难的'], ['discover', '发现'],
    ['discuss', '讨论'], ['distance', '距离'], ['doctor', '医生'], ['during', '在期间'], ['education', '教育'],
    ['effort', '努力'], ['energy', '能量'], ['enough', '足够的'], ['example', '例子'], ['excited', '兴奋的'],
    ['exercise', '锻炼'], ['expensive', '昂贵的'], ['explain', '解释'], ['factory', '工厂'], ['famous', '著名的'],
    ['favorite', '最喜欢的'], ['festival', '节日'], ['foreign', '外国的'], ['future', '未来'], ['garden', '花园'],
    ['healthy', '健康的'], ['history', '历史'], ['holiday', '假日'], ['important', '重要的'], ['improve', '提高'],
    ['include', '包括'], ['interest', '兴趣'], ['invent', '发明'], ['journey', '旅行'], ['language', '语言'],
    ['library', '图书馆'], ['machine', '机器'], ['market', '市场'], ['message', '消息'], ['minute', '分钟'],
    ['modern', '现代的'], ['mountain', '山'], ['natural', '自然的'], ['necessary', '必要的'], ['neighbor', '邻居'],
    ['notice', '注意'], ['number', '数字'], ['opinion', '观点'], ['opposite', '相反的'], ['outside', '外面'],
    ['patient', '耐心的'], ['perfect', '完美的'], ['popular', '受欢迎的'], ['practice', '练习'], ['prepare', '准备'],
    ['private', '私人的'], ['protect', '保护'], ['provide', '提供'], ['purpose', '目的'], ['quality', '质量'],
  ]),
  hard: makeBank('hard', [
    ['abandon', '放弃'], ['abstract', '抽象的'], ['academic', '学术的'], ['accurate', '准确的'], ['adequate', '足够的'],
    ['adjust', '调整'], ['advocate', '提倡'], ['allocate', '分配'], ['ambition', '抱负'], ['analyze', '分析'],
    ['annual', '年度的'], ['apparent', '明显的'], ['approach', '方法'], ['assess', '评估'], ['assume', '假设'],
    ['benefit', '益处'], ['capacity', '容量'], ['category', '类别'], ['challenge', '挑战'], ['circumstance', '情况'],
    ['civilian', '平民'], ['collapse', '倒塌'], ['commit', '承诺'], ['complex', '复杂的'], ['conduct', '实施'],
    ['confirm', '确认'], ['conflict', '冲突'], ['consequence', '后果'], ['consistent', '一致的'], ['construct', '建造'],
    ['contrast', '对比'], ['contribute', '贡献'], ['convention', '惯例'], ['coordinate', '协调'], ['corporate', '公司的'],
    ['criteria', '标准'], ['crucial', '关键的'], ['decline', '下降'], ['demonstrate', '证明'], ['derive', '获得'],
    ['detect', '察觉'], ['dimension', '维度'], ['domestic', '国内的'], ['emerge', '出现'], ['emphasis', '强调'],
    ['enable', '使能够'], ['encounter', '遇到'], ['enhance', '增强'], ['ensure', '确保'], ['equivalent', '等同的'],
    ['establish', '建立'], ['evaluate', '评价'], ['evidence', '证据'], ['expand', '扩展'], ['expertise', '专业知识'],
    ['external', '外部的'], ['facilitate', '促进'], ['factor', '因素'], ['feature', '特征'], ['finance', '金融'],
    ['foundation', '基础'], ['function', '功能'], ['generate', '产生'], ['hypothesis', '假设'], ['identify', '识别'],
    ['impact', '影响'], ['implement', '实施'], ['income', '收入'], ['indicate', '表明'], ['individual', '个人'],
    ['interpret', '解释'], ['investigate', '调查'], ['maintain', '维持'], ['majority', '多数'], ['method', '方法'],
    ['network', '网络'], ['obtain', '获得'], ['occur', '发生'], ['participate', '参与'], ['perspective', '视角'],
    ['potential', '潜在的'], ['previous', '以前的'], ['primary', '主要的'], ['principle', '原则'], ['proceed', '继续进行'],
    ['process', '过程'], ['purchase', '购买'], ['range', '范围'], ['region', '地区'], ['relevant', '相关的'],
    ['require', '要求'], ['research', '研究'], ['resource', '资源'], ['respond', '回应'], ['section', '部分'],
    ['significant', '重要的'], ['specific', '具体的'], ['strategy', '策略'], ['structure', '结构'], ['sufficient', '充足的'],
  ]),
};

export const CSV_TEMPLATE = createCsvTemplate(BUILT_IN_BANKS);

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface CustomBankMergeResult {
  banks: Record<Difficulty, WordQuestion[]>;
  updatedLevels: Difficulty[];
  questionCount: number;
}

export function parseWordQuestionCsv(csv: string): WordQuestion[] {
  const rows = parseCsvRows(csv).filter((row) => row.some((cell) => cell.trim()));
  if (rows.length <= 1) return [];

  const header = rows[0].map((cell) => cell.trim());
  const index = (...names: string[]) => {
    for (const name of names) {
      const found = header.indexOf(name);
      if (found >= 0) return found;
    }
    return -1;
  };

  return rows.slice(1).map((row, rowIndex) => {
    const difficulty = row[index('difficulty')]?.trim() as Difficulty;
    const meaning = row[index('correct', 'meaning')]?.trim() ?? '';
    const word = row[index('word')]?.trim() ?? '';

    return {
      id: row[index('id')]?.trim() || `${difficulty || 'csv'}-${word || rowIndex + 1}`,
      difficulty,
      word,
      meaning,
      options: [
        row[index('optionA')]?.trim() ?? '',
        row[index('optionB')]?.trim() ?? '',
        row[index('optionC')]?.trim() ?? '',
        row[index('optionD')]?.trim() ?? '',
      ],
    };
  });
}

export function validateWordQuestions(questions: WordQuestion[]): ValidationResult {
  const errors: string[] = [];
  const ids = new Set<string>();
  const validDifficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  questions.forEach((question, index) => {
    const row = index + 1;

    if (!question.id) errors.push(`Row ${row}: id is required.`);
    if (ids.has(question.id)) errors.push(`Row ${row}: duplicate id "${question.id}".`);
    ids.add(question.id);

    if (!validDifficulties.includes(question.difficulty)) {
      errors.push(`Row ${row}: difficulty must be easy, medium, or hard.`);
    }
    if (!question.word) errors.push(`Row ${row}: word is required.`);
    if (!question.meaning) errors.push(`Row ${row}: meaning is required.`);
    if (question.options.length !== 4 || question.options.some((option) => !option)) {
      errors.push(`Row ${row}: exactly four non-empty options are required.`);
    }
    if (!question.options.includes(question.meaning)) {
      errors.push(`Row ${row}: options must include the correct meaning.`);
    }
    if (new Set(question.options).size !== question.options.length) {
      errors.push(`Row ${row}: duplicate option found.`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function applyCustomWordQuestions(
  currentBanks: Record<Difficulty, WordQuestion[]>,
  questions: WordQuestion[],
): CustomBankMergeResult {
  const banks = { ...currentBanks };
  const updatedLevels: Difficulty[] = [];

  for (const level of ['easy', 'medium', 'hard'] as const) {
    const levelQuestions = questions.filter((question) => question.difficulty === level);
    if (levelQuestions.length === 0) continue;
    banks[level] = levelQuestions;
    updatedLevels.push(level);
  }

  return {
    banks,
    updatedLevels,
    questionCount: questions.length,
  };
}

function makeBank(difficulty: Difficulty, pairs: Array<[string, string]>): WordQuestion[] {
  if (pairs.length !== 100) {
    throw new Error(`${difficulty} bank must contain exactly 100 entries.`);
  }

  return pairs.map(([word, meaning], index) => {
    const distractors = pairs
      .filter(([, candidateMeaning]) => candidateMeaning !== meaning)
      .slice(index + 1)
      .concat(pairs.slice(0, index))
      .slice(0, 3)
      .map(([, candidateMeaning]) => candidateMeaning);

    return {
      id: `${difficulty}-${String(index + 1).padStart(3, '0')}`,
      difficulty,
      word,
      meaning,
      options: [meaning, ...distractors],
    };
  });
}

function createCsvTemplate(banks: Record<Difficulty, WordQuestion[]>): string {
  const rows = ['word,correct,optionA,optionB,optionC,optionD,difficulty'];

  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    for (const question of banks[difficulty]) {
      rows.push([
        question.word,
        question.meaning,
        ...question.options,
        question.difficulty,
      ].map(formatCsvCell).join(','));
    }
  }

  return rows.join('\n');
}

function formatCsvCell(value: string): string {
  if (!/[",\n\r]/.test(value)) return value;
  return `"${value.replaceAll('"', '""')}"`;
}

function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  row.push(cell);
  rows.push(row);

  return rows;
}
