/* ============================================
   デジタルおみくじ ― script.js
   抽選ロジック / アニメーション制御 / 紙吹雪演出 /
   履歴保存(localStorage) / テーマ切り替え
   ============================================ */
(() => {
  "use strict";

  /* ---------------------------------------------
   * 1. おみくじデータ定義
   *    weight が大きいほど出やすい（大吉・大凶はレア）
   * ------------------------------------------- */
  const FORTUNES = [
    {
      rank: "大吉", weight: 6, tone: "great",
      poem: "春風にのって 願いごとが花開く時",
      money: "臨時収入の予感、財布の紐は締めつつ楽しんで",
      love: "自分から一歩踏み出すと良い流れに",
      work: "アイデアが評価される、遠慮せず発言を",
      health: "絶好調。無理をしても大丈夫な体力あり",
      advice: "今日はどんな挑戦も追い風に。迷ったら「やる」を選んで。"
    },
    {
      rank: "中吉", weight: 14, tone: "good",
      poem: "穏やかな水面に 小さな幸せが波紋を広げる",
      money: "コツコツ貯めてきたものが実を結ぶ",
      love: "素直な気持ちが伝わりやすい一日",
      work: "着実な努力がそのまま結果に直結",
      health: "睡眠を意識するとさらに調子アップ",
      advice: "焦らず自分のペースを守るのが吉。"
    },
    {
      rank: "小吉", weight: 18, tone: "good",
      poem: "小さな灯りが 足元をやさしく照らす",
      money: "無駄遣いに気をつければ収支は安定",
      love: "会話のきっかけを大切に",
      work: "地味な作業ほど後で評価される",
      health: "軽い運動が気分転換になる",
      advice: "小さな「ありがとう」を口に出してみよう。"
    },
    {
      rank: "吉", weight: 22, tone: "good",
      poem: "凪いだ海のように 平穏な一日",
      money: "大きな動きはないが安定した運気",
      love: "現状維持がベスト、焦らずに",
      work: "予定通り進めれば問題なし",
      health: "規則正しい生活がカギ",
      advice: "いつも通りの丁寧な行動が運を呼ぶ。"
    },
    {
      rank: "末吉", weight: 18, tone: "neutral",
      poem: "曇り空の向こうに 光の兆しあり",
      money: "今は様子見、大きな買い物は先延ばしに",
      love: "焦らず相手のペースに合わせて",
      work: "後半になるほど流れが良くなる",
      health: "疲れを感じたら早めの休息を",
      advice: "結果はこれから。今は種まきの時期。"
    },
    {
      rank: "凶", weight: 12, tone: "bad",
      poem: "風向きが変わる 立ち止まって深呼吸を",
      money: "衝動買いは特に注意、一晩考えてから",
      love: "すれ違いに注意、言葉を選んで",
      work: "確認作業を怠らないこと",
      health: "無理は禁物、早めに休む勇気を",
      advice: "「今日は控えめに」を合言葉にして過ごそう。"
    },
    {
      rank: "大凶", weight: 4, tone: "bad",
      poem: "嵐の前の静けさ 焦らず備える日",
      money: "契約や大きな支出は避けるのが無難",
      love: "誤解が生まれやすい、確認を丁寧に",
      work: "普段以上に見直し・再確認を",
      health: "体調管理を最優先に、無理は厳禁",
      advice: "明日はきっと良くなる。今日は静かに過ごそう。"
    }
  ];

  const TOTAL_WEIGHT = FORTUNES.reduce((sum, f) => sum + f.weight, 0);

  function drawFortune() {
    let r = Math.random() * TOTAL_WEIGHT;
    for (const f of FORTUNES) {
      if (r < f.weight) return f;
      r -= f.weight;
    }
    return FORTUNES[FORTUNES.length - 1];
  }

  /* ---------------------------------------------
   * 2. DOM 参照
   * ------------------------------------------- */
  const drawButton = document.getElementById("drawButton");
  const resultCard = document.getElementById("resultCard");
  const resultRank = document.getElementById("resultRank");
  const resultPoem = document.getElementById("resultPoem");
  const detailMoney = document.getElementById("detailMoney");
  const detailLove = document.getElementById("detailLove");
  const detailWork = document.getElementById("detailWork");
  const detailHealth = document.getElementById("detailHealth");
  const resultAdvice = document.getElementById("resultAdvice");
  const retryButton = document.getElementById("retryButton");
  const shareButton = document.getElementById("shareButton");
  const historyList = document.getElementById("historyList");
  const historyEmpty = document.getElementById("historyEmpty");
  const clearHistoryBtn = document.getElementById("clearHistory");
  const themeToggle = document.getElementById("themeToggle");
  const toast = document.getElementById("toast");
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");

  const HISTORY_KEY = "omikuji-history-v1";
  const THEME_KEY = "omikuji-theme-v1";

  /* ---------------------------------------------
   * 3. テーマ（ライト / ダーク）切り替え
   * ------------------------------------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.querySelector(".theme-icon").textContent =
      theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem(THEME_KEY, theme);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  /* ---------------------------------------------
   * 4. トースト通知
   * ------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  /* ---------------------------------------------
   * 5. 履歴管理
   * ------------------------------------------- */
  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveHistory(history) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
  }

  function renderHistory() {
    const history = loadHistory();
    historyList.querySelectorAll("li:not(#historyEmpty)").forEach(li => li.remove());

    if (history.length === 0) {
      historyEmpty.style.display = "flex";
      return;
    }
    historyEmpty.style.display = "none";

    history.forEach(entry => {
      const li = document.createElement("li");
      const rankSpan = document.createElement("span");
      rankSpan.className = "h-rank";
      rankSpan.textContent = entry.rank;
      const timeSpan = document.createElement("span");
      timeSpan.className = "h-time";
      timeSpan.textContent = entry.time;
      li.append(rankSpan, timeSpan);
      historyList.appendChild(li);
    });
  }

  function addHistoryEntry(fortune) {
    const now = new Date();
    const time = now.toLocaleString("ja-JP", {
      month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit"
    });
    const history = loadHistory();
    history.unshift({ rank: fortune.rank, time });
    saveHistory(history);
    renderHistory();
  }

  clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
    showToast("履歴を消去しました");
  });

  /* ---------------------------------------------
   * 6. 紙吹雪アニメーション（大吉・中吉のときだけ）
   * ------------------------------------------- */
  let particles = [];
  let confettiRAF = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  const CONFETTI_COLORS = ["#c0392b", "#e8c976", "#f7ebd8", "#8e2a1f", "#ffffff"];

  function launchConfetti(count = 90) {
    const w = window.innerWidth;
    particles = Array.from({ length: count }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 120,
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 8,
      vy: -Math.random() * 9 - 4,
      size: Math.random() * 7 + 4,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.3,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      gravity: 0.28 + Math.random() * 0.1,
      life: 0
    }));
    if (confettiRAF) cancelAnimationFrame(confettiRAF);
    animateConfetti();
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    for (const p of particles) {
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life++;

      if (p.y < window.innerHeight + 40 && p.life < 260) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
    }

    if (alive) {
      confettiRAF = requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* ---------------------------------------------
   * 7. 結果表示
   * ------------------------------------------- */
  function displayResult(fortune) {
    resultRank.textContent = fortune.rank;
    resultRank.style.color =
      fortune.tone === "bad" ? "var(--color-ink-soft)" : "var(--color-vermillion)";
    resultPoem.textContent = fortune.poem;
    detailMoney.textContent = fortune.money;
    detailLove.textContent = fortune.love;
    detailWork.textContent = fortune.work;
    detailHealth.textContent = fortune.health;
    resultAdvice.textContent = fortune.advice;

    resultCard.hidden = false;
    resultCard.style.animation = "none";
    // reflow to restart animation
    void resultCard.offsetWidth;
    resultCard.style.animation = "";

    if (fortune.tone === "great" || fortune.tone === "good") {
      const count = fortune.rank === "大吉" ? 140 : 70;
      launchConfetti(count);
    }

    resultCard.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------------------------------------------
   * 8. 抽選フロー（箱をシェイク → 開く → 結果表示）
   * ------------------------------------------- */
  let isDrawing = false;

  function runDraw() {
    if (isDrawing) return;
    isDrawing = true;
    drawButton.disabled = true;
    drawButton.classList.remove("is-open");
    resultCard.hidden = true;

    drawButton.classList.add("is-shaking");

    window.setTimeout(() => {
      drawButton.classList.remove("is-shaking");
      drawButton.classList.add("is-open");

      const fortune = drawFortune();

      window.setTimeout(() => {
        displayResult(fortune);
        addHistoryEntry(fortune);
        isDrawing = false;
        drawButton.disabled = false;
      }, 260);
    }, 600);
  }

  drawButton.addEventListener("click", runDraw);
  retryButton.addEventListener("click", runDraw);

  /* ---------------------------------------------
   * 9. 結果コピー（共有）機能
   * ------------------------------------------- */
  shareButton.addEventListener("click", async () => {
    const text =
      `【デジタルおみくじ】結果は「${resultRank.textContent}」でした。\n` +
      `${resultPoem.textContent}\n` +
      `${resultAdvice.textContent}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("結果をコピーしました📋");
    } catch {
      showToast("コピーに失敗しました");
    }
  });

  /* ---------------------------------------------
   * 10. 初期化
   * ------------------------------------------- */
  initTheme();
  renderHistory();
})();
