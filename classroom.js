/* 《課堂上偷偷摸摸》共用教室引擎：老師四態 AI、風險條、罰站與結算 */
(function (global) {
  'use strict';

  const { CAST, Save, SFX } = global.Sneaky;

  const TEACHER_IMG = {
    back: 'assets/characters/teacher_back.webp',
    side: 'assets/characters/teacher_side.webp',
    front: 'assets/characters/teacher.webp'
  };

  const BOARD_LINES = [
    '「這題段考一定考喔～」',
    '「翻開課本第 42 頁…」',
    '「畫重點，不要打瞌睡！」',
    '「這裡要注意符號！」'
  ];

  const SCAN_LINES = [
    '「嗯？剛剛什麼聲音？」',
    '「誰在下面動來動去？」',
    '「我都看得到喔～」',
    '「怎麼有一股香味…？」'
  ];

  class ClassroomEngine {
    constructor(opts) {
      this.gameId = opts.gameId;
      this.duration = opts.duration || 75;
      this.timeLeft = this.duration;
      this.difficulty = opts.difficulty || 1;
      // 老師回頭頻率倍率；未指定時維持原本節奏
      this.turnFrequency = opts.turnFrequency || 1;
      this.onTick = opts.onTick || (() => {});
      this.onStateChange = opts.onStateChange || (() => {});
      this.onCaught = opts.onCaught || (() => {});
      this.onTimeout = opts.onTimeout || (() => {});

      // Teacher state machine:
      // BACK (safe) -> TELEGRAPH (warn '!') -> SCAN (danger) | PATROL (danger walking down) | FAKE_BAIT -> FAKE_SNAP
      this.state = 'BACK';
      this.stateTimer = 3.2;
      this.nextTargetState = 'SCAN';
      this.patrolDepth = 0; // 0 at podium -> 1 close to player
      this.chalkCooldown = 0;

      // Shared risk meters 0..100
      this.noise = 0;
      this.smell = 0;
      this.suspicion = 0;

      this.running = false;
      this.paused = false;
      this.ended = false;
      this._raf = null;
      this._lastTs = 0;

      // Bind DOM elements
      this.elTeacherLayer = document.getElementById('teacherLayer');
      this.elTeacherImg = document.getElementById('teacherSprite');
      this.elEyeBadge = document.getElementById('teacherEyeBadge');
      this.elSpeech = document.getElementById('teacherSpeech');
      this.elVignette = document.getElementById('dangerVignette');
      this.elTimer = document.getElementById('hudTimer');
      this.elNoiseFill = document.getElementById('meterNoise');
      this.elSmellFill = document.getElementById('meterSmell');
      this.elSuspFill = document.getElementById('meterSusp');

      this._applyTeacherVisual();
    }

    isSafe() {
      return this.state === 'BACK' || this.state === 'FAKE_BAIT';
    }

    isWarning() {
      return this.state === 'TELEGRAPH';
    }

    isDangerous() {
      return this.state === 'SCAN' || this.state === 'PATROL' || this.state === 'FAKE_SNAP';
    }

    start() {
      global.Sneaky.BGM.startStage(this);
      this.running = true;
      this.paused = false;
      this.ended = false;
      this.timeLeft = this.duration;
      this.noise = 0;
      this.smell = 0;
      this.suspicion = 0;
      this.patrolDepth = 0;
      this._enterState('BACK', 3.4);
      this._lastTs = performance.now();
      const loop = (ts) => {
        if (!this.running) return;
        const dt = Math.min(0.1, (ts - this._lastTs) / 1000);
        this._lastTs = ts;
        if (!this.paused && !this.ended) {
          this._update(dt);
        }
        this._raf = requestAnimationFrame(loop);
      };
      this._raf = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this._raf) cancelAnimationFrame(this._raf);
    }

    setPaused(p) {
      this.paused = !!p;
      this._lastTs = performance.now();
    }

    _enterState(next, dur) {
      this.state = next;
      this.stateTimer = dur / this.turnFrequency;
      this._applyTeacherVisual();
      this.onStateChange(next);
    }

    _say(text) {
      if (!this.elSpeech) return;
      this.elSpeech.textContent = text;
      this.elSpeech.classList.add('show');
      clearTimeout(this._speechTimer);
      this._speechTimer = setTimeout(() => {
        if (this.elSpeech) this.elSpeech.classList.remove('show');
      }, 1700);
    }

    _applyTeacherVisual() {
      if (!this.elTeacherImg || !this.elEyeBadge) return;
      this.elTeacherImg.classList.remove('writing');
      this.elEyeBadge.classList.remove('safe', 'warn', 'danger');
      if (this.elVignette) this.elVignette.classList.remove('warn', 'danger');

      if (this.state === 'BACK' || this.state === 'FAKE_BAIT') {
        this.elTeacherImg.src = TEACHER_IMG.back;
        this.elTeacherImg.classList.add('writing');
        this.elEyeBadge.classList.add('safe');
        this.elEyeBadge.innerHTML = '<span>😌</span><span>閉眼・安全</span>';
        this.patrolDepth = 0;
        if (this.state === 'BACK' && Math.random() < 0.55) {
          this._say(BOARD_LINES[Math.floor(Math.random() * BOARD_LINES.length)]);
        }
      } else if (this.state === 'TELEGRAPH') {
        this.elTeacherImg.src = TEACHER_IMG.side;
        this.elEyeBadge.classList.add('warn');
        this.elEyeBadge.innerHTML = '<span>！</span><span>要回頭了</span>';
        if (this.elVignette) this.elVignette.classList.add('warn');
        SFX.cough();
      } else if (this.state === 'SCAN' || this.state === 'FAKE_SNAP') {
        this.elTeacherImg.src = TEACHER_IMG.front;
        this.elEyeBadge.classList.add('danger');
        this.elEyeBadge.innerHTML = this.state === 'FAKE_SNAP'
          ? '<span>👁️！</span><span>突襲回頭！</span>'
          : '<span>👁️</span><span>張眼掃視</span>';
        if (this.elVignette) this.elVignette.classList.add('danger');
        SFX.alert();
        this._say(SCAN_LINES[Math.floor(Math.random() * SCAN_LINES.length)]);
      } else if (this.state === 'PATROL') {
        this.elTeacherImg.src = TEACHER_IMG.front;
        this.elEyeBadge.classList.add('danger');
        this.elEyeBadge.innerHTML = '<span>👁️</span><span>下台巡視！</span>';
        if (this.elVignette) this.elVignette.classList.add('danger');
        SFX.alert();
        this._say('「老師下來走走喔～」');
      }
      this._updateTeacherPosition();
    }

    _updateTeacherPosition() {
      if (!this.elTeacherLayer) return;
      // Base podium position: top 19%, scale 1. Patrol walks down aisle to top 33%, scale 1.48
      const topPct = 19 + this.patrolDepth * 14;
      const sc = 1 + this.patrolDepth * 0.48;
      this.elTeacherLayer.style.top = topPct.toFixed(1) + '%';
      this.elTeacherLayer.style.transform = 'translateX(-50%) scale(' + sc.toFixed(2) + ')';
    }

    _update(dt) {
      // Countdown timer
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.elTimer) {
        this.elTimer.textContent = Math.ceil(this.timeLeft) + 's';
      }
      if (this.timeLeft <= 0) {
        this.ended = true;
        this.timedOut = true;
        this.stop();
        try {
          this.onTimeout();
        } catch (err) {
          console.error('[classroom] onTimeout error', err);
        }
        // 保險：時間到卻沒有任何結算畫面（例如結算流程中途出錯或被中間狀態卡住）時，
        // 稍後補上逾時結算，避免遊戲卡住無法繼續或回首頁。
        const self = this;
        setTimeout(() => self._ensureTimeoutResult(), 900);
        return;
      }

      // Chalk sound while writing
      if (this.state === 'BACK') {
        this.chalkCooldown -= dt;
        if (this.chalkCooldown <= 0) {
          SFX.chalk();
          this.chalkCooldown = 1.4 + Math.random() * 1.1;
        }
      }

      // Patrol movement
      if (this.state === 'PATROL') {
        const patrolTotal = 4.0 / this.turnFrequency;
        const half = patrolTotal / 2;
        const elapsed = Math.max(0, patrolTotal - this.stateTimer);
        this.patrolDepth = elapsed < half ? (elapsed / half) : Math.max(0, (patrolTotal - elapsed) / half);
        this._updateTeacherPosition();
      } else if (this.patrolDepth > 0) {
        this.patrolDepth = Math.max(0, this.patrolDepth - dt * 2);
        this._updateTeacherPosition();
      }

      // Teacher state transitions
      this.stateTimer -= dt;
      // High noise hurries the teacher to turn!
      if (this.state === 'BACK' && this.noise >= 78) {
        this.stateTimer = Math.min(this.stateTimer, 0.25);
      }

      if (this.stateTimer <= 0) {
        if (this.state === 'BACK') {
          // Pick next threat: SCAN (50%), FAKE (25%), PATROL (25%)
          const r = Math.random();
          if (r < 0.5) this.nextTargetState = 'SCAN';
          else if (r < 0.76) this.nextTargetState = 'FAKE';
          else this.nextTargetState = 'PATROL';
          const teleDur = Math.max(0.65, 0.92 - this.difficulty * 0.08);
          this._enterState('TELEGRAPH', teleDur);
        } else if (this.state === 'TELEGRAPH') {
          if (this.nextTargetState === 'FAKE') {
            this._enterState('FAKE_BAIT', 0.65);
          } else if (this.nextTargetState === 'PATROL') {
            this._enterState('PATROL', 4.0);
          } else {
            this._enterState('SCAN', 2.0 + Math.random() * 1.1);
          }
        } else if (this.state === 'FAKE_BAIT') {
          this._enterState('FAKE_SNAP', 1.85);
        } else {
          // Return to BACK
          const backDur = 2.6 + Math.random() * 1.9;
          this._enterState('BACK', backDur);
        }
      }

      // Natural decay of noise (smell decays slower)
      this.noise = Math.max(0, this.noise - dt * 19);
      this.smell = Math.max(0, this.smell - dt * 3.5);
      this.suspicion = Math.max(0, this.suspicion - dt * 4.5);

      // Game-specific logic hook
      this.onTick(dt, this);

      this._renderMeters();
    }

    _renderMeters() {
      const setFill = (el, val) => {
        if (!el) return;
        const clamped = Math.max(0, Math.min(100, val));
        el.style.width = clamped.toFixed(0) + '%';
        el.classList.toggle('hot', clamped >= 75);
      };
      setFill(this.elNoiseFill, this.noise);
      setFill(this.elSmellFill, this.smell);
      setFill(this.elSuspFill, this.suspicion);
    }

    triggerCaught(reasonText, isJoint) {
      if (this.ended) return;
      this.ended = true;
      this.stop();
      SFX.caught();
      Save.recordCaught(this.gameId);
      this.onCaught(reasonText, !!isJoint);
      this.showPunishModal(reasonText, !!isJoint);
    }

    showPunishModal(reasonText, isJoint) {
      // 重複呼叫會由共用音訊系統忽略，例如第五節時間到原本沒有音效
      SFX.caught();
      const modal = document.getElementById('resultModal');
      const card = document.getElementById('resultCard');
      if (!modal || !card) return;
      const g = Save.getGender();
      const punishImg = g === 'f' ? 'assets/characters/punish_f.webp' : 'assets/characters/punish_m.webp';
      const title = isJoint ? '連坐罰站！！' : '抓到了！出去罰站！';
      card.innerHTML =
        '<div style="font-size:12px;font-weight:900;color:#d9483b;letter-spacing:1px;">本節失敗</div>' +
        '<h2 class="modal-title" style="color:#c9352b;">' + title + '</h2>' +
        '<img class="punish-art" src="' + punishImg + '" alt="罰站提水桶">' +
        '<p class="modal-sub" style="margin-bottom:14px;">' + reasonText + '</p>' +
        '<div class="result-actions">' +
          '<button class="btn btn-primary" id="btnRetryRound">🔄 再挑戰一次</button>' +
          '<div class="result-actions-row">' +
            '<button class="btn" id="btnGoHome">🏫 回教室</button>' +
            '<button class="btn btn-sky" id="btnNextRand">🎲 下一個隨機</button>' +
          '</div>' +
        '</div>';
      modal.classList.remove('hidden');
      this._wireResultButtons();
    }

    resultShown() {
      const modal = document.getElementById('resultModal');
      return !!(modal && !modal.classList.contains('hidden') && modal.innerText.trim().length > 0);
    }

    // 時間到時引擎會先把 ended 設為 true 再呼叫 onTimeout；
    // 若該關的結算函式用 ended 當作「已結算」判斷，會直接略過而卡住。
    // 因此：時間到、且畫面上還沒有任何結算時，仍允許顯示過關結算。
    canShowResultAfterTimeout() {
      return !!this.timedOut && !this.resultShown();
    }

    _ensureTimeoutResult() {
      if (!this.timedOut || this.resultShown()) return;
      // 第六節這類有過場劇情的情況不在此引擎內，這裡只處理共用引擎的關卡
      this.showPunishModal('下課鐘響了，這節課的偷偷摸摸行動沒能完成…', false);
    }

    showVictoryModal(opts) {
      if (this.ended && !this.canShowResultAfterTimeout()) return;
      this.ended = true;
      this.stop();
      SFX.clear();

      // Save progress + hidden evidence (never shown to player)
      Save.recordClear(this.gameId, {
        score: opts.score,
        rank: opts.rank,
        foodId: opts.foodId,
        affinityGains: opts.affinityGains,
        evidence: opts.evidence
      });

      const modal = document.getElementById('resultModal');
      const card = document.getElementById('resultCard');
      if (!modal || !card) return;

      const rankColor = opts.rank === 'S' ? '#d9483b' : opts.rank === 'A' ? '#d98218' : '#3ea86b';
      const rankLabel = opts.rankLabel || (opts.rank === 'S' ? '完美潛行 S' : opts.rank === 'A' ? '偷吃高手 A' : '驚險過關 B');
      const modalTitle = opts.title || '下課鐘響！偷吃成功 🎉';
      const retryLabel = opts.retryLabel || '🍗 再玩一次';
      const emptyHeartsHint = opts.emptyHeartsHint || '下次試著點同學頭像分享，會有意外互動喔！';
      const extraHtml = opts.extraHtml || '';

      let heartsHtml = '';
      const gains = opts.affinityGains || {};
      const entries = Object.entries(gains).filter(([, v]) => v > 0);
      if (entries.length) {
        heartsHtml = '<div class="result-hearts-row">' + entries.map(([id, v]) => {
          const c = CAST[id];
          if (!c) return '';
          const hCount = v >= 10 ? '♥♥' : '♥';
          return '<div class="heart-chip"><img src="' + c.img + '" alt="' + c.name + '"><span>' + c.name + '</span><span style="color:#e24a42;">' + hCount + '</span></div>';
        }).join('') + '</div>';
      } else {
        heartsHtml = '<p class="modal-sub" style="margin:6px 0 12px;">' + emptyHeartsHint + '</p>';
      }

      card.innerHTML =
        '<div style="display:inline-block;padding:3px 12px;border-radius:999px;border:2px solid #5b4338;background:#fff1be;font-size:12px;font-weight:900;color:' + rankColor + ';">' + rankLabel + '</div>' +
        '<h2 class="modal-title" style="margin-top:6px;">' + modalTitle + '</h2>' +
        extraHtml +
        '<div style="font-size:28px;font-weight:900;color:#493730;margin:4px 0;">' + Math.round(opts.score) + ' <span style="font-size:14px;color:#7e6558;">分</span></div>' +
        '<p class="modal-sub" style="margin-bottom:6px;">' + (opts.summary || '老師完全沒發現你在底下大快朵頤！') + '</p>' +
        heartsHtml +
        '<div class="result-actions">' +
          '<button class="btn btn-primary" id="btnRetryRound">' + retryLabel + '</button>' +
          '<div class="result-actions-row">' +
            '<button class="btn" id="btnGoHome" style="white-space:nowrap;">🏫 回首頁</button>' +
            '<button class="btn btn-sky" id="btnNextRand">🎲 下一個隨機</button>' +
          '</div>' +
        '</div>';
      modal.classList.remove('hidden');
      this._wireResultButtons();
    }

    _wireResultButtons() {
      const retry = document.getElementById('btnRetryRound');
      const home = document.getElementById('btnGoHome');
      const rand = document.getElementById('btnNextRand');
      if (retry) retry.onclick = () => { SFX.click(); location.reload(); };
      if (home) home.onclick = () => { SFX.click(); location.href = 'index.html'; };
      if (rand) rand.onclick = () => {
        SFX.click();
        const next = Save.pickRandomBuiltGame(this.gameId);
        location.href = next.href;
      };
    }
  }

  global.ClassroomEngine = ClassroomEngine;
})(window);
