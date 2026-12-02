import type { CatExpression } from '../types/catmas';

export interface CatMemeSticker {
  id: string;
  caption: string;
  expression: CatExpression;
  badgeText: string;
  propType: 'fish' | 'heart' | 'thumbs' | 'star' | 'zzz' | 'shock' | 'sweat' | 'hat';
}

/**
 * 50句固定猫猫对话句式（完全本地自洽，无需外部接口）
 */
export const CAT_FIXED_REPLIES: string[] = [
  // 1-10: 猫猫日常傲娇与自我认知
  '喵？本喵今天心情不错，特批你摸一下下巴。',
  '别看了，这棵圣诞树上最可爱的挂件就是我。',
  '嗯？叫我有事吗？没有小鱼干的话我就继续发呆了。',
  '人类，你刚才是不是偷笑我圆滚滚的脸了？',
  '虽然我是一只像素猫，但掉毛量在想象中依然很惊人。',
  '呼噜呼噜……这个温度刚刚好，适合在树枝上打盹。',
  '刚才那阵风差点把我的胡须吹歪，还好我稳住了。',
  '不要随便戳我的腮红，那是纯天然的猫猫魅力。',
  '我刚刚认真思考了三秒钟：晚饭吃罐头还是冻干？',
  '哼，看在你把我放在这么显眼的位置，勉强原谅你啦。',

  // 11-20: 圣诞节与圣诞树主题
  '圣诞快乐喵！今天的铃铛声听起来格外清脆呢。',
  '我盯着顶上那颗闪闪发光的星星已经很久了，好想拍下来！',
  '圣诞树底下的礼物盒里，是不是偷偷藏了我的猫薄荷？',
  '下雪的时候我就想缩成一团，变成一颗会呼吸的毛球。',
  '叮叮当，叮叮当，今天我是负责看守圣诞树的喵星卫士！',
  '如果圣诞老人半夜爬烟囱进来，我一定第一个去闻他的靴子。',
  '听说在圣诞夜对着猫猫许愿，实现概率会翻倍哦！',
  '树上的大家都很挤，但大家靠在一起其实超暖和的。',
  '我的圣诞愿望很简单：每天多睡两小时，再多两根猫条。',
  'MERRY CATMAS！愿你的冬天也像今晚一样亮晶晶的。',

  // 21-30: 讨食与小鱼干执念
  '检测到关键词缺失：请补充“小鱼干”后重新与我对话。',
  '咕噜……听起来像肚子在唱歌，其实是想吃冻干的信号。',
  '只要你晃一晃零食袋，哪怕我在树顶也能瞬间瞬移下来。',
  '别光顾着拍照啦，圣诞节的加餐罐头什么时候开呀？',
  '一条小鱼干换我眨一次眼，两条小鱼干换我唱《铃儿响叮当》。',
  '今天过节，可以破例给我吃一口没有加盐的水煮鸡胸肉吗？',
  '我闻到了烤火鸡的香味……还是说只是我的幻想？',
  '给你个眼神自己体会：我的碗已经见底十分钟了。',
  '如果你现在掏出猫条，我就把圣诞树最棒的C位让给你拍照。',
  '吃饱喝足才有力气继续卖萌，这可是猫界第一定律！',

  // 31-40: 贴贴治愈与温柔慢眨眼
  '慢慢对你眨一下眼睛——这是猫猫语言里的“最喜欢你”哦。',
  '工作或学习累了的话，就来圣诞树下和我们发会呆吧。',
  '不管外面有多冷，屏幕里的这棵小树永远为你亮着灯。',
  '把烦恼都交给我吧，我用肉垫帮你一拳一拳拍飞！',
  '其实我一直偷偷记住你的名字，每次点我我都会超开心。',
  '如果今天有点不开心，允许你把脸埋进我毛茸茸的怀里三秒钟。',
  '你把我们排得这么好看，你一定是全世界最温柔的铲屎官！',
  '贴贴！今天的幸福电量已经通过呼噜声为你充满啦。',
  '雪花落下来的时候别怕，本喵会陪你一起数到天亮。',
  '记住哦，你和这棵树上的每一只小猫一样，都是独一无二的宝贝。',

  // 41-50: 复古电子游戏 & 8-bit 脑洞台词
  '滴！存档点已激活：你与当前猫猫的亲密度提升了 10 点。',
  '警告：前方检测到超高浓度可爱电波，请及时保存圣诞树！',
  '我试着按了一下键盘上的空格键，结果自己原地跳了三像素。',
  '作为 1994 年复古终端的原住民，我最喜欢听 8-bit 芯片音乐啦！',
  '刚才是你晃动圣诞树的吗？我的像素差点散架变成马赛克！',
  '隐藏提示：连续多点几次树顶的大星星，会有神奇的事情发生哦。',
  '系统消息：本喵刚刚学会了新技能——【原地卖萌攻击】！',
  '别告诉别人，其实我每天半夜都会趁你关掉网页后开派对。',
  'CPU 温度正常，今日猫猫能量输出：100% 满格运行中！',
  '按 START 键开始新的一年吧，无论去哪都要带着猫猫的好运气！',
];

/**
 * 12种复古像素猫猫表情包回复配置
 */
export const CAT_MEME_STICKERS: CatMemeSticker[] = [
  {
    id: 'meme-good',
    caption: '本喵很满意',
    expression: 'happy',
    badgeText: '好耶！',
    propType: 'thumbs',
  },
  {
    id: 'meme-fish',
    caption: '给点小鱼干吧',
    expression: 'shy',
    badgeText: '投喂？',
    propType: 'fish',
  },
  {
    id: 'meme-love',
    caption: '猫猫贴贴攻击',
    expression: 'happy',
    badgeText: '♥ 贴贴',
    propType: 'heart',
  },
  {
    id: 'meme-sleep',
    caption: '已进入省电模式',
    expression: 'sleepy',
    badgeText: 'Zzz...',
    propType: 'zzz',
  },
  {
    id: 'meme-shock',
    caption: '猫猫震惊.jpg',
    expression: 'surprise',
    badgeText: '！？',
    propType: 'shock',
  },
  {
    id: 'meme-cool',
    caption: '墨镜一戴谁也不爱',
    expression: 'glasses',
    badgeText: 'COOL',
    propType: 'star',
  },
  {
    id: 'meme-angry',
    caption: '哼！略略略',
    expression: 'angry',
    badgeText: '超凶！',
    propType: 'sweat',
  },
  {
    id: 'meme-cry',
    caption: '委屈巴巴.png',
    expression: 'crying',
    badgeText: '呜呜',
    propType: 'fish',
  },
  {
    id: 'meme-star',
    caption: '圣诞祝福发射',
    expression: 'christmas_hat',
    badgeText: '★ 祝愿',
    propType: 'hat',
  },
  {
    id: 'meme-peek',
    caption: '暗中观察.gif',
    expression: 'normal',
    badgeText: '盯——',
    propType: 'star',
  },
  {
    id: 'meme-blush',
    caption: '突然脸红！',
    expression: 'shy',
    badgeText: '////',
    propType: 'heart',
  },
  {
    id: 'meme-ok',
    caption: '收到圣诞指令',
    expression: 'normal',
    badgeText: 'OK!',
    propType: 'thumbs',
  },
];

export type QuickTopic = 'random' | 'pet' | 'snack' | 'christmas' | 'meme';

const TOPIC_RANGES: Record<QuickTopic, [number, number]> = {
  random: [0, 49],
  pet: [30, 39],
  snack: [20, 29],
  christmas: [10, 19],
  meme: [40, 49],
};

export function pickFixedCatDialogue(
  topic: QuickTopic = 'random',
  userInput?: string,
  excludeIndices: number[] = []
): { text: string; index: number; sticker: CatMemeSticker } {
  let effectiveTopic = topic;

  // Lightweight local keyword matching if the user typed text (zero external service needed)
  if (userInput && userInput.trim()) {
    const q = userInput.trim();
    if (/鱼|吃|饿|罐头|零食|肉|饭|猫条|喂/.test(q)) {
      effectiveTopic = 'snack';
    } else if (/圣诞|雪|树|星|礼|快乐|许愿|新年/.test(q)) {
      effectiveTopic = 'christmas';
    } else if (/摸|抱|亲|爱|贴|喜欢|乖|可爱|难过|累/.test(q)) {
      effectiveTopic = 'pet';
    } else if (/游戏|像素|音乐|歌|按键|彩蛋|哈哈/.test(q)) {
      effectiveTopic = 'meme';
    }
  }

  const [start, end] = TOPIC_RANGES[effectiveTopic];
  const candidates: number[] = [];
  for (let i = start; i <= end; i++) {
    if (!excludeIndices.includes(i)) {
      candidates.push(i);
    }
  }

  const pool =
    candidates.length > 0
      ? candidates
      : Array.from({ length: end - start + 1 }, (_, k) => start + k);

  const chosenIdx = pool[Math.floor(Math.random() * pool.length)];

  // Pick a fitting sticker
  let stickerPool = CAT_MEME_STICKERS;
  if (effectiveTopic === 'snack') {
    stickerPool = CAT_MEME_STICKERS.filter((s) =>
      ['meme-fish', 'meme-cry', 'meme-good'].includes(s.id)
    );
  } else if (effectiveTopic === 'christmas') {
    stickerPool = CAT_MEME_STICKERS.filter((s) =>
      ['meme-star', 'meme-good', 'meme-love'].includes(s.id)
    );
  } else if (effectiveTopic === 'pet') {
    stickerPool = CAT_MEME_STICKERS.filter((s) =>
      ['meme-love', 'meme-blush', 'meme-sleep'].includes(s.id)
    );
  }

  const sticker =
    stickerPool[Math.floor(Math.random() * stickerPool.length)] ||
    CAT_MEME_STICKERS[0];

  return {
    text: CAT_FIXED_REPLIES[chosenIdx],
    index: chosenIdx,
    sticker,
  };
}
