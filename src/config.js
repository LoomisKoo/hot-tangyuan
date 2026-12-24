// Winter Solstice Warm Bowl — Rich Catalog: 10 Opaque Cute Tangyuan, 8 Dumplings, 7 Bowls, 6 Soups, 8 Blessing Flags

window.TANGYUAN_CONFIG = {
  BOWLS: [
    {
      id: 'cream-kiln',
      name: '奶油窑变陶',
      tag: '温润粗陶',
      swatch: ['#E4D7C3', '#C5AE91'],
      outerColor: '#DFD2BD',
      innerColor: '#EAE0CF',
      rimColor: '#9E7E5C',
      roughness: 0.46,
      clearcoat: 0.3,
      clearcoatRoughness: 0.32
    },
    {
      id: 'song-celadon',
      name: '宋韵影青瓷',
      tag: '冰裂描金',
      swatch: ['#B0C9C0', '#83A398'],
      outerColor: '#A8C2B9',
      innerColor: '#BDD4CC',
      rimColor: '#C49A52',
      roughness: 0.22,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16
    },
    {
      id: 'blue-white',
      name: '青花缠枝碗',
      tag: '釉下青花',
      swatch: ['#ECE8DF', '#355485'],
      outerColor: '#EAE6DD',
      innerColor: '#EFECE4',
      rimColor: '#355485',
      roughness: 0.2,
      clearcoat: 0.76,
      clearcoatRoughness: 0.14
    },
    {
      id: 'persimmon-red',
      name: '朱红描金碗',
      tag: '朱红喜庆',
      swatch: ['#B63E2B', '#CFA559'],
      outerColor: '#B23B28',
      innerColor: '#EFE5D6',
      rimColor: '#D4A85B',
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16
    },
    {
      id: 'sakura-glaze',
      name: '樱粉柔釉碗',
      tag: '奶油粉瓷',
      swatch: ['#EDD0D4', '#D7A8B0'],
      outerColor: '#E7C8CC',
      innerColor: '#F3E3E5',
      rimColor: '#C78E97',
      roughness: 0.28,
      clearcoat: 0.62,
      clearcoatRoughness: 0.2
    },
    {
      id: 'warm-apricot',
      name: '焦糖粗陶钵',
      tag: '日系复古',
      swatch: ['#C99D73', '#966A43'],
      outerColor: '#B98A60',
      innerColor: '#DFC7AB',
      rimColor: '#7B5332',
      roughness: 0.54,
      clearcoat: 0.24,
      clearcoatRoughness: 0.36
    },
    {
      id: 'dark-stone',
      name: '黑釉窑变碗',
      tag: '侘寂黑陶',
      swatch: ['#433A34', '#2A231F'],
      outerColor: '#3B322C',
      innerColor: '#4A3F38',
      rimColor: '#8B7056',
      roughness: 0.42,
      clearcoat: 0.38,
      clearcoatRoughness: 0.28
    }
  ],

  SOUPS: [
    {
      id: 'osmanthus',
      name: '桂花酒酿',
      tag: '清甜微醺',
      swatch: ['#E8C98F', '#CE9F4E'],
      color: '#DEC08A',
      deepColor: '#B58944',
      opacity: 0.8,
      garnish: 'osmanthus'
    },
    {
      id: 'ginger',
      name: '红糖姜茶',
      tag: '暖胃驱寒',
      swatch: ['#A85227', '#6E2E11'],
      color: '#96471E',
      deepColor: '#5B220A',
      opacity: 0.86,
      garnish: 'ginger'
    },
    {
      id: 'clear-broth',
      name: '鲜骨暖汤',
      tag: '葱花芝麻',
      swatch: ['#E5D2B0', '#C3A676'],
      color: '#D5BE97',
      deepColor: '#A98957',
      opacity: 0.78,
      garnish: 'scallion'
    },
    {
      id: 'spicy-sour',
      name: '红油酸汤',
      tag: '饺子绝配',
      swatch: ['#C94E2C', '#8F2612'],
      color: '#B84222',
      deepColor: '#7B1E0C',
      opacity: 0.86,
      garnish: 'scallion'
    },
    {
      id: 'taro-milk',
      name: '芋泥椰奶',
      tag: '绵密丝滑',
      swatch: ['#D5C0DC', '#B498C2'],
      color: '#CBB4D4',
      deepColor: '#A182B0',
      opacity: 0.92,
      garnish: 'taro'
    },
    {
      id: 'matcha-milk',
      name: '宇治抹茶乳',
      tag: '茶香微苦',
      swatch: ['#A8BE8B', '#7B965E'],
      color: '#9AB27D',
      deepColor: '#6D8751',
      opacity: 0.9,
      garnish: 'matcha'
    }
  ],

  TANGYUAN_STYLES: [
    // === 10 款不透明软糯可爱汤圆 ===
    {
      id: 'classic',
      category: 'tangyuan',
      name: '白玉原味',
      shape: 'round',
      pattern: 'solid',
      color: '#F0E9DC',
      accent: '#DFD4C0',
      radius: 0.41,
      defaultExpr: 'cozy',
      defaultFilling: 'sesame',
      lines: ['软软糯糯～', '岁岁安康！', '热乎乎的真舒服']
    },
    {
      id: 'marble-sesame',
      category: 'tangyuan',
      name: '水墨大理石',
      shape: 'round',
      pattern: 'marble-ink',
      color: '#EFE9DE',
      accent: '#59524D',
      radius: 0.42,
      defaultExpr: 'none',
      defaultFilling: 'sesame',
      lines: ['黑芝麻晕染～', '咬开直接爆浆！', '颜值担当']
    },
    {
      id: 'sakura-pink',
      category: 'tangyuan',
      name: '红曲樱花粉',
      shape: 'round',
      pattern: 'marble-pink',
      color: '#F2CFD3',
      accent: '#DE9FA8',
      radius: 0.41,
      defaultExpr: 'shy',
      defaultFilling: 'redbean',
      lines: ['粉粉嫩嫩～', '甜到心里啦', '今天要开心哦']
    },
    {
      id: 'pumpkin-gold',
      category: 'tangyuan',
      name: '南瓜金玉',
      shape: 'round',
      pattern: 'solid',
      color: '#EBC274',
      accent: '#D49E48',
      radius: 0.41,
      defaultExpr: 'bean',
      defaultFilling: 'custard',
      lines: ['暖黄南瓜皮～', '岁末添金喜', '咸蛋黄流心绝了']
    },
    {
      id: 'matcha',
      category: 'tangyuan',
      name: '宇治抹茶',
      shape: 'round',
      pattern: 'marble-matcha',
      color: '#A0B882',
      accent: '#759156',
      radius: 0.41,
      defaultExpr: 'wink',
      defaultFilling: 'matcha-lava',
      lines: ['淡淡抹茶香～', '清新不腻口', '咬一口试试！']
    },
    {
      id: 'taro',
      category: 'tangyuan',
      name: '香芋紫薯',
      shape: 'round',
      pattern: 'marble-taro',
      color: '#C7AED4',
      accent: '#9E7FB0',
      radius: 0.41,
      defaultExpr: 'cozy',
      defaultFilling: 'custard',
      lines: ['软糯芋泥香～', '紫气东来！', '泡在汤里好暖']
    },
    {
      id: 'cocoa-mochi',
      category: 'tangyuan',
      name: '可可曲奇',
      shape: 'round',
      pattern: 'cocoa-speck',
      color: '#A87D5C',
      accent: '#68462E',
      radius: 0.41,
      defaultExpr: 'cool',
      defaultFilling: 'sesame',
      lines: ['醇厚可可香～', '暖冬治愈力', '甜度刚刚好']
    },
    {
      id: 'cat-paw',
      category: 'tangyuan',
      name: '软萌猫爪',
      shape: 'paw',
      pattern: 'solid',
      color: '#F3E4E6',
      accent: '#E292A3',
      radius: 0.43,
      defaultExpr: 'none',
      defaultFilling: 'redbean',
      lines: ['肉垫软乎乎～', '给你踩踩奶', '糯叽叽满分！']
    },
    {
      id: 'bunny-mochi',
      category: 'tangyuan',
      name: '奶白兔团',
      shape: 'bunny',
      pattern: 'solid',
      color: '#F3ECE0',
      accent: '#ECAAB0',
      radius: 0.42,
      defaultExpr: 'bean',
      defaultFilling: 'redbean',
      lines: ['兔兔泡热汤～', '耳朵软软的', '平安喜乐']
    },
    {
      id: 'bear-mochi',
      category: 'tangyuan',
      name: '焦糖熊团',
      shape: 'bear',
      pattern: 'solid',
      color: '#C99B72',
      accent: '#EFE3D1',
      radius: 0.42,
      defaultExpr: 'cozy',
      defaultFilling: 'custard',
      lines: ['小熊暖呼呼～', '冬日抱抱你', '泡澡真惬意']
    },

    // === 8 款精致手作水饺 ===
    {
      id: 'dumpling-classic',
      category: 'dumpling',
      name: '手捏鲜肉饺',
      shape: 'dumpling',
      pattern: 'solid',
      color: '#EFE5D1',
      accent: '#D5C09E',
      radius: 0.48,
      defaultExpr: 'none',
      defaultFilling: 'pork-broth',
      lines: ['来口饺子！', '绝不冻耳朵！', '鲜汁满满～']
    },
    {
      id: 'dumpling-cabbage',
      category: 'dumpling',
      name: '翡翠百财饺',
      shape: 'dumpling',
      pattern: 'cabbage-two-tone',
      color: '#EEF0E6',
      accent: '#639C53',
      radius: 0.48,
      defaultExpr: 'bean',
      defaultFilling: 'pork-broth',
      lines: ['翡翠百财进门！', '白绿渐变绝了', '新岁招百财']
    },
    {
      id: 'dumpling-spinach',
      category: 'dumpling',
      name: '菠菜鲜虾饺',
      shape: 'dumpling',
      pattern: 'solid',
      color: '#8CB473',
      accent: '#688F51',
      radius: 0.48,
      defaultExpr: 'cozy',
      defaultFilling: 'pork-broth',
      lines: ['清香翡翠皮～', '咬开爆鲜汁！', '岁岁安康！']
    },
    {
      id: 'dumpling-pumpkin',
      category: 'dumpling',
      name: '金黄南瓜饺',
      shape: 'dumpling',
      pattern: 'solid',
      color: '#ECC36E',
      accent: '#CE9B3C',
      radius: 0.48,
      defaultExpr: 'wink',
      defaultFilling: 'custard',
      lines: ['金灿灿的饺子！', '好运滚滚来', '皮薄馅大～']
    },
    {
      id: 'dumpling-pink',
      category: 'dumpling',
      name: '胭脂火龙饺',
      shape: 'dumpling',
      pattern: 'solid',
      color: '#E8A5B0',
      accent: '#CC7888',
      radius: 0.48,
      defaultExpr: 'blush',
      defaultFilling: 'pork-broth',
      lines: ['粉红少女饺～', '甜咸都可爱', '热乎仪式感']
    },
    {
      id: 'dumpling-purple',
      category: 'dumpling',
      name: '紫气东来饺',
      shape: 'dumpling',
      pattern: 'solid',
      color: '#BFA4CE',
      accent: '#9879AB',
      radius: 0.48,
      defaultExpr: 'shy',
      defaultFilling: 'pork-broth',
      lines: ['紫气东来！', '紫薯面皮超香', '今日大吉']
    },
    {
      id: 'dumpling-ink',
      category: 'dumpling',
      name: '黑金墨鱼饺',
      shape: 'dumpling',
      pattern: 'ink-gold',
      color: '#3A3634',
      accent: '#D9AE54',
      radius: 0.48,
      defaultExpr: 'cool',
      defaultFilling: 'gold-fortune',
      lines: ['高端黑金水饺！', '一口鲜掉眉毛', '酷炫又热乎']
    },
    {
      id: 'dumpling-ingot',
      category: 'dumpling',
      name: '招财元宝饺',
      shape: 'ingot',
      pattern: 'solid',
      color: '#EBC26C',
      accent: '#CE9B3E',
      radius: 0.47,
      defaultExpr: 'star',
      defaultFilling: 'gold-fortune',
      lines: ['元宝进碗来！', '2027 暴富预定', '招财进宝饺！']
    }
  ],

  EXPRESSIONS: [
    { id: 'cozy', name: '惬意泡汤' },
    { id: 'bean', name: '乖巧豆豆' },
    { id: 'shy', name: '委屈巴巴' },
    { id: 'star', name: '星星财迷' },
    { id: 'wink', name: '元气眨眼' },
    { id: 'blush', name: '害羞嘟嘴' },
    { id: 'cool', name: '酷盖墨镜' },
    { id: 'none', name: '素颜留白' }
  ],

  TAGS: [
    { id: 'none', text: '无签', bg: '#EAE0D2', fg: '#7B604B' },
    { id: 'fu', text: '岁岁安康', bg: '#C44A34', fg: '#FBF5E8' },
    { id: 'rich', text: '暴富', bg: '#C9442D', fg: '#FCE39C' },
    { id: 'lucky', text: '大吉大利', bg: '#B93E2B', fg: '#FBF5E8' },
    { id: 'wealth', text: '招财进宝', bg: '#D19A36', fg: '#3A2416' },
    { id: 'smooth', text: '诸事顺遂', bg: '#F7EFE2', fg: '#A83B28' },
    { id: 'ear', text: '不冻耳朵', bg: '#F7EFE2', fg: '#3A271E' },
    { id: 'reunion', text: '人间团圆', bg: '#B93E2B', fg: '#FBF5E8' },
    { id: 'luck1', text: '好运+1', bg: '#5C7E4B', fg: '#FBF6EC' }
  ],

  FILLINGS: [
    {
      id: 'sesame',
      name: '黑芝麻流沙',
      color: '#2B2523',
      highlight: '#5A504B',
      isSSR: false,
      fortune: '日子如黑芝麻流沙般绵密顺遂。'
    },
    {
      id: 'custard',
      name: '咸蛋黄流心',
      color: '#E59522',
      highlight: '#FFD26A',
      isSSR: false,
      fortune: '岁末添金喜，每一口都是闪闪发光的小确幸。'
    },
    {
      id: 'matcha-lava',
      name: '宇治抹茶心',
      color: '#678B44',
      highlight: '#A2C276',
      isSSR: false,
      fortune: '冬日藏清欢，愿你新岁自在从容，满目生机。'
    },
    {
      id: 'redbean',
      name: '蜜酿红豆沙',
      color: '#853533',
      highlight: '#BC5F5B',
      isSSR: false,
      fortune: '相思入暖碗，所念之人皆在身旁，岁岁团圆。'
    },
    {
      id: 'pork-broth',
      name: '鲜肉灌汤汁',
      color: '#C77A3B',
      highlight: '#F0B674',
      isSSR: false,
      fortune: '端起饺子碗，暖胃又护耳，新岁万事兴旺！'
    },
    {
      id: 'gold-fortune',
      name: '暴富金箔心',
      color: '#DDA635',
      highlight: '#FFF0A8',
      isSSR: true,
      fortune: '【SSR 隐藏签】咬到纯金箔流心！2027 财源滚滚，好事连连！'
    }
  ],

  FORTUNES: [
    '吃碗热汤圆与水饺，把寒气都融化。',
    '天寒岁暮，愿你碗里有热气，心中有欢喜。',
    '人间小团圆，今年稳稳收官。',
    '长夜将尽，春归有期，愿所盼皆如约而至。',
    '把一整年的温柔，都煮进这碗热气腾腾的汤圆饺里。'
  ],

  /* 进度门：每类只开放前两款；无签始终可摘 */
  GATE: {
    food: {
      'sakura-pink': 'mid',
      'pumpkin-gold': 'mid',
      matcha: 'mid',
      taro: 'mid',
      'cocoa-mochi': 'mid',
      'cat-paw': 'mid',
      'bunny-mochi': 'rare',
      'bear-mochi': 'rare',
      'dumpling-spinach': 'mid',
      'dumpling-pumpkin': 'mid',
      'dumpling-pink': 'mid',
      'dumpling-purple': 'mid',
      'dumpling-ink': 'rare',
      'dumpling-ingot': 'rare'
    },
    bowl: {
      'blue-white': 'mid',
      'persimmon-red': 'mid',
      'sakura-glaze': 'mid',
      'warm-apricot': 'mid',
      'dark-stone': 'rare'
    },
    soup: {
      'clear-broth': 'mid',
      'spicy-sour': 'mid',
      'taro-milk': 'mid',
      'matcha-milk': 'rare'
    },
    tag: {
      lucky: 'mid',
      wealth: 'mid',
      smooth: 'mid',
      ear: 'mid',
      reunion: 'rare',
      luck1: 'rare'
    },
    expr: {
      cool: 'mid',
      star: 'rare'
    },
    poster: {
      crimson: 'mid',
      snow: 'mid',
      cream: 'rare'
    }
  }
};
