/* 《課堂上偷偷摸摸》共用資料、存檔系統、音效與音樂槽位 */
(function (global) {
  'use strict';

  const SAVE_KEY = 'sneaky_v1';
  const GALLERY_KEY = 'sneaky_gallery_v1';

  /*
   * 統一音訊檔案開關表（所有檔案皆放於 assets/audio/<key>.mp3）
   * 尚未放檔前維持 false，避免任何 404 或 console 錯誤；
   * 放入對應 .mp3 後只要把該鍵改成 true 即可啟用，未啟用或播放失敗時自動回退為 WebAudio 合成音效。
   */
  const AUDIO_FILES = {
    // ===== 背景音樂 BGM =====
    bgm_home: false,              // 首頁課表背景音樂
    bgm_game01: false,            // 第一節：吃東西
    bgm_game02: false,            // 第二節：化妝
    bgm_game03: false,            // 第三節：喝飲料
    bgm_game04: false,            // 第四節：打牌
    bgm_game05: false,            // 第五節：傳紙條
    bgm_game06: false,            // 第六節：考試作弊
    bgm_game07: false,            // 第七節：偷運動
    bgm_ending: false,            // 畢業前夕通用結局配樂（各結局專屬曲缺省時的回退）

    // ===== 各結局繪圖專屬配樂（未啟用時依序回退 bgm_ending -> 合成和弦） =====
    bgm_end_nanshen_yes: false,   // 男神・告白成功結局
    bgm_end_nanshen_no: false,    // 男神・冷冷拒絕結局
    bgm_end_nushen_yes: false,    // 女神・告白成功結局
    bgm_end_nushen_no: false,     // 女神・姊妹團拒絕結局
    bgm_end_badminton: false,     // 羽球社長・拉入社結局
    bgm_end_xueba: false,         // 學霸・相約考台大結局
    bgm_end_clown: false,         // 搞笑王・漫才搭檔結局
    bgm_end_fengji: false,        // 風紀股長・想吃炸雞結局
    bgm_end_teacher: false,       // 班導・樹下等你結局
    bgm_end_principal: false,     // 隱藏結局・校長七件證物留級
    bgm_end_shura: false,         // 修羅場・左右開弓結局

    // ===== 具名音效 SFX（未啟用時自動回退為 WebAudio 合成音） =====
    sfx_click: false,             // 介面按鈕點擊
    sfx_chalk: false,             // 老師寫黑板粉筆聲
    sfx_cough: false,             // 老師清喉嚨（即將回頭預警）
    sfx_turn: false,              // 老師突然轉頭／「！」警戒音
    sfx_caught: false,            // 被抓到罰站警報音
    sfx_crunch: false,            // 酥脆咀嚼聲（炸雞、海苔、乖乖）
    sfx_soft_chew: false,         // 柔和咀嚼聲（滷味、臭豆腐）
    sfx_slurp: false,             // 喝飲料吸吮聲（第三節預留）
    sfx_rustle: false,            // 拆零食包裝沙沙聲
    sfx_straw_pop: false,         // 手搖杯插吸管「啵」一聲（第三節預留）
    sfx_hide: false,              // 快速藏進抽屜聲
    sfx_book_slam: false,         // 急忙闔上課本「啪」一聲（第二節）
    sfx_powder_puff: false,       // 粉撲輕拍撲粉聲（第二節）
    sfx_lipstick_pop: false,      // 拔開／塗口紅「啵」一聲（第二節）
    sfx_fan: false,               // 搧風散味聲
    sfx_paper_plane: false,       // 射紙飛機／偷運動破風聲（第六、七節預留）
    sfx_card: false,              // 出牌／抽鬼牌刷牌聲（第四節預留）
    sfx_heart: false,             // 分享成功／好感提升愛心音效
    sfx_success: false,           // 關卡過關歡呼音
    sfx_fail: false,              // 時間到／失敗提示音
    sfx_pearl_shoot: false,       // 珍奶珍珠噴出去（第三節）
    sfx_bottom_slurp: false,      // 杯底見底「嗶嚕嚕嚕」聲（第三節）
    sfx_spill: false,             // 飲料灑出來（第三節）
    sfx_tissue_wipe: false,       // 衛生紙擦地（第三節）
    sfx_desk_bump: false,         // 隔壁同學撞桌子（第三節）
    sfx_tape_peel: false,         // 利樂包撕膠帶吸管（第三節）
    sfx_wrapper: false,           // 利樂包剝塑膠吸管套（第三節）
    sfx_pack_squeeze: false,      // 利樂包捏噴牛奶（第三節）
    sfx_pack_crumple: false,      // 利樂包吸扁「噗啵啵」（第三節）
    sfx_can_open: false,          // 汽水慢開拉環「嘶」（第三節）
    sfx_can_hiss_loud: false,     // 汽水快開拉環「啪嘶」（第三節）
    sfx_fizz: false,              // 汽水搖晃起泡噴出（第三節）
    sfx_burp: false,              // 汽水大打嗝（第三節）
    sfx_burp_stifle: false,       // 捂嘴忍住打嗝「嗯」（第三節）
    sfx_can_clank: false,         // 空汽水罐重放「叩」（第三節）
    sfx_slap: false               // 修羅場甩巴掌「啪！」
  };

  const CAST = {
    nanshen: {
      id: 'nanshen',
      name: '男神',
      role: '籃球隊',
      img: 'assets/characters/nanshen.webp',
      color: '#dee8fa',
      quip: '「分我一口？別被老師看到喔。」'
    },
    nushen: {
      id: 'nushen',
      name: '女神',
      role: '班上人氣王',
      img: 'assets/characters/nushen.webp',
      color: '#fae2f0',
      quip: '「味道不要太重啦，姊妹們都在看～」'
    },
    badminton: {
      id: 'badminton',
      name: '羽球社長',
      role: '熱血招社員',
      img: 'assets/characters/badminton.webp',
      color: '#ffe2c4',
      quip: '「這反應速度！放學來羽球社！」'
    },
    xueba: {
      id: 'xueba',
      name: '學霸',
      role: '全班第一名',
      img: 'assets/characters/xueba.webp',
      color: '#def0e2',
      quip: '「上課認真聽…不過你好像很穩？」'
    },
    clown: {
      id: 'clown',
      name: '搞笑王',
      role: '鄰座搗蛋鬼',
      img: 'assets/characters/clown.webp',
      color: '#fff1be',
      quip: '「哈哈！有吃的怎麼沒算我一份！」'
    },
    fengji: {
      id: 'fengji',
      name: '風紀股長',
      role: '嚴守紀律',
      img: 'assets/characters/fengji.webp',
      color: '#e8e3f7',
      quip: '「我盯著你喔……（那是炸雞嗎？）」'
    }
  };

  /*
   * 七節課表資料模型：
   * - 第六節（game06 考試作弊）為最後製作的進階關卡：
   *   開局自選 2 項道具（橡皮擦小抄／水瓶標籤／小抄紙飛機／自動鉛筆敲桌暗號），
   *   每項皆具「自看」與「幫同學」兩種用法；偶發事件如吊扇強風把紙飛機吹進監考老師手裡；
   *   角落附座位小地圖顯示監考老師位置與視線；傳給同學的答案是否正確取決於玩家自己答對與否。
   */
  const GAMES = [
    { id: 'game01', period: '第一節', title: '吃東西', icon: '🍗', desc: '偷吃零食＋分享連坐', href: 'game01.html', built: true, bgmSlot: 'bgm_game01' },
    { id: 'game02', period: '第二節', title: '化妝', icon: '💄', desc: '課本後偷完妝', href: 'game02.html', built: true, bgmSlot: 'bgm_game02' },
    { id: 'game03', period: '第三節', title: '喝飲料', icon: '🧋', desc: '偷插吸管不啵聲', href: 'game03.html', built: true, bgmSlot: 'bgm_game03' },
    { id: 'game04', period: '第四節', title: '打牌', icon: '🃏', desc: '桌下抽鬼牌／比大小', href: 'game04.html', built: true, bgmSlot: 'bgm_game04' },
    { id: 'game05', period: '第五節', title: '傳紙條', icon: '💌', desc: '古早戀愛選項告白', href: 'game05.html', built: true, bgmSlot: 'bgm_game05' },
    { id: 'game06', period: '第六節', title: '考試作弊', icon: '📝', desc: '五種小抄躲監考＋幫人作弊', href: 'game06.html', built: true, bgmSlot: 'bgm_game06' },
    { id: 'game07', period: '第七節', title: '偷運動', icon: '🏸', desc: '紙飛機與迷你羽球', href: 'game07.html', built: true, bgmSlot: 'bgm_game07' }
  ];

  /*
   * 畢業前夕・校園樹下結局資料模型（七節全破後判定，每張結局繪圖各自對應獨立音樂槽位）
   */
  const ENDINGS = {
    nanshen_yes: { id: 'nanshen_yes', title: '男神・心動告白', character: 'nanshen', bgmSlot: 'bgm_end_nanshen_yes', fallbackBgm: 'bgm_ending' },
    nanshen_no:  { id: 'nanshen_no',  title: '男神・冷酷發卡', character: 'nanshen', bgmSlot: 'bgm_end_nanshen_no',  fallbackBgm: 'bgm_ending' },
    nushen_yes:  { id: 'nushen_yes',  title: '女神・純愛告白', character: 'nushen',  bgmSlot: 'bgm_end_nushen_yes',  fallbackBgm: 'bgm_ending' },
    nushen_no:   { id: 'nushen_no',   title: '女神・姊妹團勸退', character: 'nushen',  bgmSlot: 'bgm_end_nushen_no',   fallbackBgm: 'bgm_ending' },
    badminton:   { id: 'badminton',   title: '羽球社長・熱血入社', character: 'badminton', bgmSlot: 'bgm_end_badminton', fallbackBgm: 'bgm_ending' },
    xueba:       { id: 'xueba',       title: '學霸・相約考台大', character: 'xueba',   bgmSlot: 'bgm_end_xueba',       fallbackBgm: 'bgm_ending' },
    clown:       { id: 'clown',       title: '搞笑王・漫才搭檔', character: 'clown',   bgmSlot: 'bgm_end_clown',       fallbackBgm: 'bgm_ending' },
    fengji:      { id: 'fengji',      title: '風紀股長・那塊炸雞', character: 'fengji', bgmSlot: 'bgm_end_fengji',      fallbackBgm: 'bgm_ending' },
    teacher:     { id: 'teacher',     title: '班導・樹下約談', character: 'teacher', bgmSlot: 'bgm_end_teacher',     fallbackBgm: 'bgm_ending' },
    principal:   { id: 'principal',   title: '隱藏結局・校長的七件證物', character: 'principal', bgmSlot: 'bgm_end_principal', fallbackBgm: 'bgm_ending', hidden: true },
    shura:       { id: 'shura',       title: '修羅場・左右開弓', character: 'shura',     bgmSlot: 'bgm_end_shura',     fallbackBgm: 'bgm_ending' }
  };

  function createDefaultSave() {
    return {
      version: 1,
      gender: null,
      cleared: {},
      affinity: {
        nanshen: 0,
        nushen: 0,
        badminton: 0,
        xueba: 0,
        clown: 0,
        fengji: 0
      },
      caughtCount: {
        game01: 0, game02: 0, game03: 0, game04: 0,
        game05: 0, game06: 0, game07: 0
      },
      totalCaught: 0,
      evidence: {},
      // 第二節被畫成「妝花了」的同學。之後製作結局時，Save.wasRuined(mateId) 為 true 的同學
      // 會多一句抱怨，例如：「……但你上次把我畫成熊貓，我還沒原諒你喔」。目前只儲存資料。
      ruinedFaces: {},
      splashedMates: {},
      jointCaught: {},
      helpLog: {},          // 第六節幫同學傳答案：{ mateId: { correct, wrong, deliberateWrong } }
      q7Confession: null,   // 第六節第七題：'yes' | 'no' | 'secret'
      seenTutorial: {},
      settings: { sound: true, bgm: true }
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const base = createDefaultSave();
      return {
        ...base,
        ...parsed,
        cleared: { ...base.cleared, ...(parsed.cleared || {}) },
        affinity: { ...base.affinity, ...(parsed.affinity || {}) },
        caughtCount: { ...base.caughtCount, ...(parsed.caughtCount || {}) },
        evidence: { ...base.evidence, ...(parsed.evidence || {}) },
        ruinedFaces: { ...base.ruinedFaces, ...(parsed.ruinedFaces || {}) },
        splashedMates: { ...base.splashedMates, ...(parsed.splashedMates || {}) },
        jointCaught: { ...base.jointCaught, ...(parsed.jointCaught || {}) },
        helpLog: { ...base.helpLog, ...(parsed.helpLog || {}) },
        seenTutorial: { ...base.seenTutorial, ...(parsed.seenTutorial || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
    } catch (e) {
      return createDefaultSave();
    }
  }

  function writeSave(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      // ignore storage errors
    }
    return data;
  }

  function loadGallery() {
    let gal = {};
    try {
      const raw = localStorage.getItem(GALLERY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') gal = parsed;
      }
    } catch (e) {
      gal = {};
    }
    // Migrate legacy seenEndings out of sneaky_v1 if present
    try {
      const saveRaw = localStorage.getItem(SAVE_KEY);
      if (saveRaw) {
        const sp = JSON.parse(saveRaw);
        if (sp && sp.seenEndings && typeof sp.seenEndings === 'object') {
          let migrated = false;
          for (const [k, v] of Object.entries(sp.seenEndings)) {
            if (v && ENDINGS[k] && !gal[k]) {
              gal[k] = typeof v === 'object' ? v : { seenAt: Date.now(), count: 1 };
              migrated = true;
            }
          }
          delete sp.seenEndings;
          localStorage.setItem(SAVE_KEY, JSON.stringify(sp));
          if (migrated) localStorage.setItem(GALLERY_KEY, JSON.stringify(gal));
        }
      }
    } catch (e) {
      // ignore migration errors
    }
    return gal;
  }

  function writeGallery(gal) {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(gal));
    } catch (e) {
      // ignore storage errors
    }
    return gal;
  }

  const SneakySave = {
    load: loadSave,
    save: writeSave,
    reset() {
      const fresh = createDefaultSave();
      writeSave(fresh);
      return fresh;
    },
    setGender(g) {
      const d = loadSave();
      d.gender = g === 'f' ? 'f' : 'm';
      return writeSave(d);
    },
    getGender() {
      return loadSave().gender || 'm';
    },
    setSound(enabled) {
      const d = loadSave();
      d.settings.sound = !!enabled;
      return writeSave(d);
    },
    isSoundOn() {
      return loadSave().settings.sound !== false;
    },
    markTutorialSeen(gameId) {
      const d = loadSave();
      d.seenTutorial[gameId] = true;
      return writeSave(d);
    },
    hasSeenTutorial(gameId) {
      return !!loadSave().seenTutorial[gameId];
    },
    recordCaught(gameId) {
      const d = loadSave();
      d.caughtCount[gameId] = (d.caughtCount[gameId] || 0) + 1;
      d.totalCaught = (d.totalCaught || 0) + 1;
      return writeSave(d);
    },
    recordClear(gameId, opts) {
      const d = loadSave();
      const prev = d.cleared[gameId] || { bestScore: 0, bestRank: 'B', plays: 0, clears: 0 };
      const score = Math.round(opts.score || 0);
      const rankOrder = { B: 1, A: 2, S: 3 };
      const rank = opts.rank || 'B';
      d.cleared[gameId] = {
        bestScore: Math.max(prev.bestScore || 0, score),
        bestRank: (rankOrder[rank] || 1) >= (rankOrder[prev.bestRank] || 0) ? rank : prev.bestRank,
        plays: (prev.plays || 0) + 1,
        clears: (prev.clears || 0) + 1,
        lastFood: opts.foodId || prev.lastFood || null,
        clearedAt: Date.now()
      };
      if (opts.affinityGains) {
        for (const [mateId, pts] of Object.entries(opts.affinityGains)) {
          if (typeof d.affinity[mateId] === 'number' && typeof pts === 'number' && Number.isFinite(pts) && pts !== 0) {
            d.affinity[mateId] = Math.max(0, d.affinity[mateId] + pts);
          }
        }
      }
      if (opts.evidence && opts.evidence.title) {
        d.evidence[gameId] = {
          ...opts.evidence,
          recordedAt: Date.now()
        };
      }
      return writeSave(d);
    },
    // 妝花了：只套用好感變化與記錄花掉的臉，不記通關、不被抓、不留證物
    recordRuinedMakeup(mateId, affinityChanges) {
      const d = loadSave();
      for (const [id, pts] of Object.entries(affinityChanges || {})) {
        if (typeof d.affinity[id] === 'number' && Number.isFinite(pts)) {
          d.affinity[id] = Math.max(0, d.affinity[id] + pts);
        }
      }
      if (mateId && CAST[mateId] && typeof d.affinity[mateId] === 'number') {
        // 結局尚未製作；之後可依此資料加入該同學的抱怨台詞
        d.ruinedFaces[mateId] = true;
      }
      return writeSave(d);
    },
    // 供之後的結局使用：被畫花臉的同學會抱怨，例如「……但你上次把我畫成熊貓，我還沒原諒你喔」
    wasRuined(mateId) {
      const d = loadSave();
      return !!(d.ruinedFaces && d.ruinedFaces[mateId]);
    },
    recordSplashed(mateId, drinkId) {
      if (!mateId || !CAST[mateId]) return loadSave();
      const d = loadSave();
      if (!d.splashedMates) d.splashedMates = {};
      d.splashedMates[mateId] = ['pack', 'boba', 'soda'].includes(drinkId) ? drinkId : true;
      return writeSave(d);
    },
    getSplashDrink(mateId) {
      const d = loadSave();
      const v = d.splashedMates && d.splashedMates[mateId];
      return ['pack', 'boba', 'soda'].includes(v) ? v : null;
    },
    wasSplashed(mateId) {
      const d = loadSave();
      return !!(d.splashedMates && d.splashedMates[mateId]);
    },
    recordJointCaught(mateId) {
      if (!mateId || !CAST[mateId]) return loadSave();
      const d = loadSave();
      d.jointCaught[mateId] = true;
      return writeSave(d);
    },
    recordHelp(mateId, opts) {
      if (!mateId || !CAST[mateId]) return loadSave();
      const o = opts || {};
      const d = loadSave();
      const h = d.helpLog[mateId] || { correct: 0, wrong: 0, deliberateWrong: 0 };
      if (o.correct) h.correct += 1; else h.wrong += 1;
      if (!o.correct && o.deliberate) h.deliberateWrong += 1;
      d.helpLog[mateId] = h;
      return writeSave(d);
    },
    getHelp(mateId) {
      const d = loadSave();
      return (d.helpLog && d.helpLog[mateId]) || { correct: 0, wrong: 0, deliberateWrong: 0 };
    },
    setQ7Confession(v) {
      const d = loadSave();
      d.q7Confession = (v === 'yes' || v === 'no' || v === 'secret') ? v : null;
      return writeSave(d);
    },
    getQ7Confession() {
      return loadSave().q7Confession || null;
    },
    wasJointCaught(mateId) {
      const d = loadSave();
      return !!(d.jointCaught && d.jointCaught[mateId]);
    },
    recordEndingSeen(endingId) {
      if (!endingId || !ENDINGS[endingId]) return loadGallery();
      const gal = loadGallery();
      const prev = gal[endingId];
      const prevCount = prev && typeof prev === 'object' ? (prev.count || 0) : (prev ? 1 : 0);
      gal[endingId] = { seenAt: Date.now(), count: prevCount + 1 };
      return writeGallery(gal);
    },
    hasSeenEnding(endingId) {
      const gal = loadGallery();
      return !!gal[endingId];
    },
    getSeenEndings() {
      const gal = loadGallery();
      return Object.keys(ENDINGS).filter((id) => !!gal[id]);
    },
    allGamesCleared() {
      const d = loadSave();
      return GAMES.every((g) => d.cleared[g.id] && d.cleared[g.id].clears > 0);
    },
    evaluateEnding(saveData) {
      const d = saveData || loadSave();
      const allCleared = GAMES.every((g) => d.cleared && d.cleared[g.id] && d.cleared[g.id].clears > 0);
      const totalCaught = Number(d.totalCaught) || 0;
      const allEvidence = GAMES.every((g) => d.evidence && d.evidence[g.id] && d.evidence[g.id].title);
      if (allCleared && totalCaught === 0 && allEvidence) {
        return { unlocked: allCleared, id: 'principal', tied: [], reason: 'all_cleared_zero_caught_all_evidence' };
      }
      if (totalCaught >= 5) {
        return { unlocked: allCleared, id: 'teacher', tied: [], reason: 'total_caught_ge_5' };
      }
      const mateIds = ['nanshen', 'nushen', 'badminton', 'xueba', 'clown', 'fengji'];
      const scores = mateIds.map((id) => ({ id, pts: Math.max(0, Number(d.affinity && d.affinity[id]) || 0) }));
      const maxPts = Math.max(...scores.map((s) => s.pts));
      if (maxPts <= 0) {
        return { unlocked: allCleared, id: 'teacher', tied: [], reason: 'all_affinity_zero_fallback' };
      }
      const top = scores.filter((s) => s.pts === maxPts).map((s) => s.id);
      if (top.length >= 2) {
        return { unlocked: allCleared, id: 'shura', tied: top, maxPts, reason: 'affinity_tie' };
      }
      const winner = top[0];
      const jointCaught = !!(d.jointCaught && d.jointCaught[winner]);
      const help = d.helpLog && d.helpLog[winner];
      const deliberateWrong = !!(help && help.deliberateWrong > 0);
      if (winner === 'nanshen') {
        const ok = maxPts >= 60 && !jointCaught && !deliberateWrong;
        return { unlocked: allCleared, id: ok ? 'nanshen_yes' : 'nanshen_no', tied: [], maxPts, jointCaught, reason: ok ? 'nanshen_ge_60' : 'nanshen_rejected' };
      }
      if (winner === 'nushen') {
        const ok = maxPts >= 60 && !jointCaught && !deliberateWrong;
        return { unlocked: allCleared, id: ok ? 'nushen_yes' : 'nushen_no', tied: [], maxPts, jointCaught, reason: ok ? 'nushen_ge_60' : 'nushen_rejected' };
      }
      return { unlocked: allCleared, id: winner, tied: [], maxPts, reason: 'top_affinity' };
    },
    getClearedCount() {
      const d = loadSave();
      return GAMES.filter((g) => d.cleared[g.id] && d.cleared[g.id].clears > 0).length;
    },
    isCleared(gameId) {
      const d = loadSave();
      return !!(d.cleared[gameId] && d.cleared[gameId].clears > 0);
    },
    affinityHearts(mateId) {
      const pts = Math.max(0, Number(loadSave().affinity[mateId]) || 0);
      if (pts >= 25) return 3;
      if (pts >= 10) return 2;
      if (pts >= 1) return 1;
      return 0;
    },
    pickRandomBuiltGame(excludeId) {
      const built = GAMES.filter((g) => g.built);
      if (!built.length) return GAMES[0];
      const pool = built.length > 1 ? built.filter((g) => g.id !== excludeId) : built;
      return pool[Math.floor(Math.random() * pool.length)];
    }
  };

  /* ===== WebAudio 合成器 ＋ MP3 槽位回退 ===== */
  let audioCtx = null;
  function getCtx() {
    if (!SneakySave.isSoundOn()) return null;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type, gainVal, slideTo) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(gainVal || 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playNoise(dur, filterFreq, gainVal, q) {
    const ctx = getCtx();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq || 1800;
    filt.Q.value = q || 1.5;
    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(gainVal || 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  const sfxCache = {};
  function playSfxSlot(slotKey, synthFallback) {
    if (!SneakySave.isSoundOn()) return;
    if (AUDIO_FILES[slotKey]) {
      try {
        if (!sfxCache[slotKey]) {
          sfxCache[slotKey] = new Audio('assets/audio/' + slotKey + '.mp3');
        }
        const a = sfxCache[slotKey].cloneNode();
        a.volume = 0.7;
        a.play().catch(() => synthFallback());
        return;
      } catch (e) {
        // fallback below
      }
    }
    synthFallback();
  }

  const SFX = {
    click() { playSfxSlot('sfx_click', () => playTone(560, 0.06, 'triangle', 0.1, 720)); },
    chalk() { playSfxSlot('sfx_chalk', () => playNoise(0.09, 2600, 0.04, 3.0)); },
    cough() { playSfxSlot('sfx_cough', () => { playNoise(0.11, 620, 0.14, 1.2); playTone(165, 0.1, 'sawtooth', 0.06, 110); }); },
    alert() { playSfxSlot('sfx_turn', () => playTone(740, 0.09, 'square', 0.09, 980)); },
    turn()  { this.alert(); },
    rustle() { playSfxSlot('sfx_rustle', () => playNoise(0.07, 3200, 0.09, 1.2)); },
    crunch() { playSfxSlot('sfx_crunch', () => { playNoise(0.08, 1700, 0.15, 0.9); playTone(210, 0.05, 'triangle', 0.08, 120); }); },
    softChew() { playSfxSlot('sfx_soft_chew', () => playNoise(0.06, 900, 0.07, 1.8)); },
    slurp() { playSfxSlot('sfx_slurp', () => playTone(320, 0.14, 'sine', 0.09, 760)); },
    strawPop() { playSfxSlot('sfx_straw_pop', () => playTone(260, 0.08, 'triangle', 0.16, 680)); },
    hide() { playSfxSlot('sfx_hide', () => playTone(380, 0.11, 'sine', 0.1, 170)); },
    bookSlam() { playSfxSlot('sfx_book_slam', () => { playNoise(0.09, 520, 0.2, 0.8); playTone(145, 0.08, 'triangle', 0.15, 72); }); },
    powderPuff() { playSfxSlot('sfx_powder_puff', () => playNoise(0.11, 2200, 0.06, 1.1)); },
    lipstickPop() { playSfxSlot('sfx_lipstick_pop', () => playTone(340, 0.07, 'sine', 0.14, 720)); },
    fan() { playSfxSlot('sfx_fan', () => playNoise(0.18, 700, 0.09, 0.8)); },
    paperPlane() { playSfxSlot('sfx_paper_plane', () => playNoise(0.22, 1200, 0.08, 1.0)); },
    card() { playSfxSlot('sfx_card', () => playNoise(0.05, 2400, 0.1, 1.5)); },
    share() {
      playSfxSlot('sfx_heart', () => {
        playTone(523, 0.08, 'triangle', 0.11);
        setTimeout(() => playTone(659, 0.1, 'triangle', 0.11), 70);
      });
    },
    heart() { this.share(); },
    caught() {
      playSfxSlot('sfx_caught', () => {
        playTone(440, 0.14, 'sawtooth', 0.14, 330);
        setTimeout(() => playTone(311, 0.16, 'sawtooth', 0.14, 233), 130);
        setTimeout(() => playTone(207, 0.32, 'sawtooth', 0.14, 130), 270);
      });
    },
    fail() {
      playSfxSlot('sfx_fail', () => {
        playTone(330, 0.15, 'triangle', 0.12, 220);
        setTimeout(() => playTone(220, 0.24, 'triangle', 0.12, 165), 140);
      });
    },
    win() {
      playSfxSlot('sfx_success', () => {
        const notes = [523, 659, 784, 1046];
        notes.forEach((n, idx) => {
          setTimeout(() => playTone(n, 0.14, 'triangle', 0.13), idx * 90);
        });
      });
    },
    success() { this.win(); },
    slap() {
      playSfxSlot('sfx_slap', () => {
        playNoise(0.11, 2400, 0.28, 0.8);
        playTone(180, 0.08, 'triangle', 0.2, 65);
      });
    }
  };

  /* BGM 管理器：嚴格檢查 AUDIO_FILES 旗標，未開啟絕不發送請求 */
  const BGM = {
    audio: null,
    currentSlot: null,
    init(slotKey) {
      this.stop();
      if (!slotKey || !AUDIO_FILES[slotKey]) return;
      this.currentSlot = slotKey;
      this.audio = new Audio('assets/audio/' + slotKey + '.mp3');
      this.audio.loop = true;
      this.audio.volume = 0.35;
    },
    initEnding(endingId) {
      const def = ENDINGS[endingId];
      const specific = def ? def.bgmSlot : null;
      if (specific && AUDIO_FILES[specific]) {
        this.init(specific);
        this.play();
        return;
      }
      if (AUDIO_FILES.bgm_ending) {
        this.init('bgm_ending');
        this.play();
        return;
      }
      // Synthesized gentle ending chord fallback
      [392, 494, 587, 784].forEach((f, idx) => {
        setTimeout(() => playTone(f, 0.35, 'sine', 0.07), idx * 110);
      });
    },
    play() {
      if (this.audio && SneakySave.isSoundOn()) {
        this.audio.play().catch(() => {});
      }
    },
    pause() {
      if (this.audio) this.audio.pause();
    },
    stop() {
      if (this.audio) {
        this.audio.pause();
        this.audio.currentTime = 0;
        this.audio = null;
      }
      this.currentSlot = null;
    }
  };

  /* Toast 輕提示 */
  let toastTimer = null;
  function showToast(msg, ms) {
    let el = document.getElementById('sneakyToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sneakyToast';
      el.className = 'toast';
      const shell = document.querySelector('.app-shell') || document.body;
      shell.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2100);
  }

  /* 防止 iOS Safari 與其他手機瀏覽器誤觸放大 */
  (function lockPageViewport() {
    const cancel = (e) => { if (e.cancelable) e.preventDefault(); };
    ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach((type) => {
      document.addEventListener(type, cancel, { passive: false });
    });
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1 || (typeof e.scale === 'number' && e.scale !== 1)) cancel(e);
    }, { passive: false });

    let lastTap = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTap < 350) {
        // 可點元素保留原生 click，並由 touch-action 防止雙擊縮放
        const target = e.target;
        const clickable = target && target.closest &&
          target.closest('button, a, input, select, textarea, label, [role="button"], .modal-card');
        if (!clickable) cancel(e);
        lastTap = 0;
      } else {
        lastTap = now;
      }
    }, { passive: false });

    const VIEWPORT = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
    let lastReset = 0;
    function restore() {
      if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
      [document.documentElement, document.body, document.querySelector('.app-shell')].forEach((el) => {
        if (!el) return;
        if (el.scrollTop) el.scrollTop = 0;
        if (el.scrollLeft) el.scrollLeft = 0;
      });
      const vv = window.visualViewport;
      if (vv && (Math.abs(vv.scale - 1) > 0.01 || Math.abs(vv.offsetTop) > 1 || Math.abs(vv.offsetLeft) > 1)) {
        const now = Date.now();
        const meta = document.querySelector('meta[name="viewport"]');
        if (meta && now - lastReset > 500) {
          lastReset = now;
          if (Math.abs(vv.scale - 1) > 0.01) {
            meta.setAttribute('content', VIEWPORT + ', maximum-scale=1.0');
            requestAnimationFrame(() => meta.setAttribute('content', VIEWPORT));
          }
        }
        window.scrollTo(0, 0);
      }
    }
    window.addEventListener('scroll', restore, { passive: true });
    window.addEventListener('pageshow', restore);
    window.addEventListener('resize', restore);
    window.addEventListener('orientationchange', restore);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', restore);
      window.visualViewport.addEventListener('scroll', restore);
    }
  })();

  global.Sneaky = {
    AUDIO_FILES,
    CAST,
    GAMES,
    ENDINGS,
    Save: SneakySave,
    SFX,
    BGM,
    showToast
  };
})(window);
