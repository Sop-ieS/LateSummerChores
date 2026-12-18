// ==========================================
// 【區塊 1】落地窗左側塵埃粒子生成（分三種大小）
// ==========================================
(function createDustParticles() {
  const dustLayer = document.getElementById("dust-layer");
  if (!dustLayer) return;

  const dustCount = 36; // 塵埃總數量，可依畫面調整

  for (let i = 0; i < dustCount; i++) {
    const dot = document.createElement("span");
    const roll = Math.random(); // 0 ~ 1 之間的隨機數

    let size;
    let maxOpacity;

    if (roll < 0.1) {
      // 【偶爾出現】半透明超大圓光點（約 10% 機率）
      dot.className = "dust dust--orb";
      size = (Math.random() * 35 + 45).toFixed(1); // 45px ~ 80px（更有大型散景光斑感）
      maxOpacity = (Math.random() * 0.14 + 0.12).toFixed(2); // 半透明：0.12 ~ 0.26
    } else if (roll < 0.4) {
      // 【較大顆】原本設定的較大微粒（約 30% 機率）
      dot.className = "dust dust--large";
      size = (Math.random() * 3 + 5.5).toFixed(1); // 5.5px ~ 8.5px
      maxOpacity = (Math.random() * 0.35 + 0.25).toFixed(2);
    } else {
      // 【原本大小】細微粒（約 60% 機率）
      dot.className = "dust dust--normal";
      size = (Math.random() * 2.5 + 2).toFixed(1); // 2px ~ 4.5px
      maxOpacity = (Math.random() * 0.45 + 0.2).toFixed(2);
    }

    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;

    // 水平位置限制在左半邊（0% ~ 52%），集中在落地窗陽光那一側
    dot.style.left = `${(Math.random() * 52).toFixed(1)}%`;
    dot.style.top = `${(Math.random() * 100).toFixed(1)}%`;

    // 最大透明度與飄動時間（大光點飄得慢一點會更有氛圍）
    dot.style.setProperty("--max-opacity", maxOpacity);
    const baseDuration = roll < 0.1 ? Math.random() * 10 + 16 : Math.random() * 10 + 10;
    dot.style.animationDuration = `${baseDuration.toFixed(1)}s`;
    dot.style.animationDelay = `${(Math.random() * -16).toFixed(1)}s`;

    dustLayer.appendChild(dot);
  }
})();

// 2. Start 按鈕點擊事件（之後接上 Day 1 劇情時，把這裡改成切換到遊戲畫面）
const startBtn = document.getElementById("start-btn");
if (startBtn) {
  startBtn.addEventListener("click", () => {
    // 之後這裡會呼叫開始遊戲函式，例如：enterDay(1);
    console.log("Start clicked - 準備進入第 1 天");
  });
}

// 3. 角落音效開關狀態切換（之後接上實際 Audio 物件）
const soundBtn = document.getElementById("sound-toggle");
let isSoundOn = true;
if (soundBtn) {
  soundBtn.addEventListener("click", () => {
    isSoundOn = !isSoundOn;
    soundBtn.classList.toggle("is-muted", !isSoundOn);
  });
}
// ==========================================
// 【區塊 2】三段式 Loading 轉場與選角邏輯
// ==========================================
(function initScreenFlow() {
  const startBtn = document.querySelector(".start-hit-area");
  const loadingScreen = document.getElementById("loading-screen");
  const loadingMedia = document.getElementById("loading-media");
  const roleScreen = document.getElementById("role-screen");
  const roleBtns = document.querySelectorAll(".role-btn");

  // 這裡集中放三個轉場動畫的檔名（之後換檔名只要改這三行！）
  const LOADING_ASSETS = {
    intro: "loading-intro.gif",     // 1. 選角前的固定轉場動畫
    footman: "loading-footman.gif", // 2. 選男僕後的轉場動畫
    maid: "loading-maid.gif",       // 3. 選女僕後的轉場動畫
  };

  window.playerRole = null;
  let loadingTimer = null;

  // 共用轉場函式：先換好動畫圖檔 → 顯示 Loading → 結束後執行 callback
  function playLoading(assetSrc, durationMs, onComplete) {
    if (!loadingScreen) {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    if (loadingMedia && assetSrc) {
      loadingMedia.src = assetSrc;
    }

    clearTimeout(loadingTimer);
    loadingScreen.classList.remove("is-hidden");

    loadingTimer = setTimeout(() => {
      loadingScreen.classList.add("is-hidden");
      if (typeof onComplete === "function") {
        onComplete();
      }
    }, durationMs);
  }

  // 點擊 Start：播「固定第一支動畫」→ 進入選角色畫面
  if (startBtn && roleScreen) {
    startBtn.addEventListener("click", () => {
      playLoading(LOADING_ASSETS.intro, 1800, () => {
        roleScreen.classList.remove("is-hidden");
      });
    });
  }

  // 點擊男僕 / 女僕：依選擇切換「男僕或女僕動畫」→ 進入第 1 天
  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedRole = btn.dataset.role; // "footman" 或 "maid"
      window.playerRole = selectedRole;
      roleScreen.classList.add("is-hidden");

      const nextAsset =
        selectedRole === "maid" ? LOADING_ASSETS.maid : LOADING_ASSETS.footman;

      playLoading(nextAsset, 1800, () => {
        // 這裡之後直接接「第 1 天」畫面顯示的函式！
        console.log("準備進入第 1 天，角色：", window.playerRole);
      });
    });
  });
})();
