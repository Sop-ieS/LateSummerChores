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
      size = (Math.random() * 95 + 105).toFixed(1); // 45px ~ 80px（更有大型散景光斑感）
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

// 角落音效開關狀態切換（之後接上實際 Audio 物件）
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
    intro: "mopload.gif",   // 1. 選角前的固定轉場動畫
    valet: "valetload.gif", // 2. 選男僕後的轉場動畫
    maid: "maidload.gif",   // 3. 選女僕後的轉場動畫
  };

  window.playerRole = null;
  let loadingTimer = null;
  let isTransitioning = false;

  // 共用轉場函式：先換好動畫圖檔 → 顯示 Loading → 結束後執行 callback
  function playLoading(assetSrc, durationMs, onComplete) {
    if (!loadingScreen) {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    isTransitioning = true;

    if (loadingMedia && assetSrc) {
      loadingMedia.src = assetSrc;
    }

    clearTimeout(loadingTimer);
    loadingScreen.classList.remove("is-hidden");

    loadingTimer = setTimeout(() => {
      loadingScreen.classList.add("is-hidden");
      isTransitioning = false;
      if (typeof onComplete === "function") {
        onComplete();
      }
    }, durationMs);
  }

  // 點擊 Start：播「固定第一支動畫」→ 進入選角色畫面
  if (startBtn && roleScreen) {
    startBtn.addEventListener("click", () => {
      if (isTransitioning) return;
      playLoading(LOADING_ASSETS.intro, 1800, () => {
        roleScreen.classList.remove("is-hidden");
      });
    });
  }

  // 點擊男僕 / 女僕：依選擇切換「男僕或女僕動畫」→ 進入第 1 天
  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isTransitioning) return;
      const selectedRole = btn.dataset.role; // "valet" 或 "maid"
      window.playerRole = selectedRole;
      roleScreen.classList.add("is-hidden");

      const nextAsset =
        selectedRole === "maid" ? LOADING_ASSETS.maid : LOADING_ASSETS.valet;

           playLoading(nextAsset, 1800, () => {
        if (typeof window.startDay1Intro === "function") {
          window.startDay1Intro();
        }
      });
    });
  });
})();
// ==========================================
// 【區塊 4】第 1 天開場演出控制器
// ==========================================
(function initDay1Intro() {
  const introScreen = document.getElementById("day1-intro");
  const introText = document.getElementById("intro-text");
  const introBg = document.getElementById("intro-bg");
  const eyelid = document.getElementById("eyelid-overlay");
  const eyelid = document.getElementById("eyelid-overlay");
  const wakeVeil = document.getElementById("wake-veil");

  // 劇本清單（之後想加台詞直接往陣列裡塞）
  const INTRO_STEPS = [
    { type: "text", content: "「熱。」", fade: true },
    { type: "text", content: "熱得頭暈目眩，汗流浹背。", fade: false },
    { type: "text", content: "在這個小房間裡，", fade: false },
    { type: "text", content: "簡直能要了命。", fade: false },
    { type: "wake" }, // （5）橢圓眼睛眨一下（有點模糊）
  ];

  let stepIndex = 0;
  let isFading = false;
  let isWaking = false;
  let fadeTimer = null;

// 開始播第 1 天開場（提供給選角轉場結束後呼叫）
  window.startDay1Intro = function () {
    if (!introScreen) return;
    stepIndex = 0;
    isFading = false;
    isWaking = false;
    // 文字階段保持純黑，不先顯示 A1 底圖
    if (introBg) {
      introBg.style.backgroundImage = "";
      introBg.classList.remove("is-visible", "is-blurry");
    }
    if (wakeVeil) {
      wakeVeil.classList.remove("is-active", "is-clearing");
    }

    // 讓睜眼動畫背景先帶入 A1 底圖並維持模糊
    if (introBg) {
      introBg.style.backgroundImage = `url("${WALL_BG.A1}")`;
      introBg.classList.add("is-blurry");
    }
    if (eyelid) {
      eyelid.classList.remove("is-hidden", "is-opening");
    }

    introScreen.classList.remove("is-hidden");
    showStep(stepIndex);
  };

  function showStep(index) {
    const step = INTRO_STEPS[index];
if (!step) {
      if (window.RoomSceneRouter && typeof window.RoomSceneRouter.openRoomAtA1 === "function") {
        window.RoomSceneRouter.openRoomAtA1();
      } else {
        console.log("開場結束，準備進入四面空間");
      }
      return;
    }

    if (step.type === "text") {
      introText.classList.remove("is-fade-in");
      void introText.offsetWidth; // 重置動畫
      introText.textContent = step.content;

      if (step.fade) {
        isFading = true;
        introText.style.opacity = "";
        introText.style.filter = "";
        introText.classList.add("is-fade-in");

        clearTimeout(fadeTimer);
        fadeTimer = setTimeout(() => {
          isFading = false;
        }, 1400); // 對應 CSS 的 textFadeIn 1.4s
      } else {
        isFading = false;
        introText.style.opacity = "1";
        introText.style.filter = "none";
      }
    } else if (step.type === "wake") {
      isWaking = true;
      introText.textContent = "";

      // 先讓背景模糊，再播睜眼＋眨一下
      if (introBg) introBg.classList.add("is-blurry");
      if (eyelid) {
        eyelid.classList.remove("is-hidden", "is-opening");
        void eyelid.offsetWidth;
        eyelid.classList.add("is-opening");
      }

      // 眼睛眨開後半段慢慢對焦變清晰
      setTimeout(() => {
        if (introBg) introBg.classList.remove("is-blurry");
      }, 1100);

      setTimeout(() => {
        if (eyelid) eyelid.classList.add("is-hidden");
        isWaking = false;
        stepIndex++;
        showStep(stepIndex);
      }, 2250);
    }
  }
  } else if (step.type === "wake") {
      isWaking = true;
      introText.textContent = "";

      if (introBg) {
        introBg.style.backgroundImage = `url("${WALL_BG.A1}")`;
        introBg.classList.add("is-visible", "is-blurry");
      }
      if (wakeVeil) {
        wakeVeil.classList.remove("is-clearing");
        wakeVeil.classList.add("is-active");
      }
      if (eyelid) {
        eyelid.classList.remove("is-hidden", "is-opening");
        void eyelid.offsetWidth;
        eyelid.classList.add("is-opening");
      }

      // 眨開後半段：退掉 70% 黑幕、慢慢對焦
      setTimeout(() => {
        if (wakeVeil) {
          wakeVeil.classList.remove("is-active");
          wakeVeil.classList.add("is-clearing");
        }
        if (introBg) introBg.classList.remove("is-blurry");
      }, 900);

      // 完全睜開後底圖完整呈現，再切進正式房間 A1
      setTimeout(() => {
        if (eyelid) eyelid.classList.add("is-hidden");
        isWaking = false;
        stepIndex++;
        showStep(stepIndex);
      }, 2250);
    }

  // 點螢幕任何地方推進
  if (introScreen) {
    introScreen.addEventListener("click", () => {
      if (isWaking) return; // 睜眼動畫播放中先鎖住

      if (isFading) {
        // 如果「」內淡入還在播：立刻中斷動畫，讓字完整呈現
        clearTimeout(fadeTimer);
        introText.classList.remove("is-fade-in");
        introText.style.opacity = "1";
        introText.style.filter = "none";
        isFading = false;
        return;
      }

      // 進入下一則
      stepIndex++;
      showStep(stepIndex);
    });
  }
})();
const WALL_ORDER = ["A1", "B1", "A2", "B2"];

const WALL_BG = {
  A1: "playerroomfrontnback.PNG",
  A2: "playerroomfrontnback.PNG",
  B1: "playerroomleftnright.PNG",
  B2: "playerroomleftnright.PNG",
};

const CLOSEUP_RETURN_WALL = {
  door_corridor: "A1",
  bed: "A2",
  desk: "B1",
  luggage: "B2",
};

const sceneState = {
  wallIndex: 0,          // 0 = A1
  closeup: null,         // null | 'bed' | 'desk' | 'luggage' | 'door_corridor'
  canExitDoor: false,    // 外部可更新（鋪床＆換裝完成後設 true）
  isTransitioning: false,
};

const els = {
  intro: document.getElementById("day1-intro"),
  introBg: document.querySelector("#day1-intro .intro-bg"),
  roomScreen: document.getElementById("room-screen"),
  roomStage: document.getElementById("room-stage"),
  roomWallBg: document.getElementById("room-wall-bg"),
  closeupLayer: document.getElementById("closeup-layer"),
  exitCloseupBtn: document.getElementById("exit-closeup-btn"),
  blackout: document.getElementById("blackout-fade"),
};

function currentWallId() {
  return WALL_ORDER[sceneState.wallIndex];
}

// 1. 睜眼動畫時先讓 A1 底圖隱約出現
function prepareIntroWithA1() {
  if (els.introBg) {
    els.introBg.style.backgroundImage = `url("${WALL_BG.A1}")`;
    els.introBg.classList.add("is-blurry");
  }
}

// 2. 渲染目前牆面（左右轉向不走黑屏）
function renderWall() {
  const wallId = currentWallId();
  sceneState.closeup = null;
  els.roomStage.classList.remove("is-closeup");
  els.closeupLayer.style.backgroundImage = "";
  els.roomWallBg.style.backgroundImage = `url("${WALL_BG[wallId]}")`;
  document.dispatchEvent(new CustomEvent("room:wallChanged", { detail: { wallId } }));
}

function turnWall(delta) {
  if (sceneState.closeup || sceneState.isTransitioning) return;
  sceneState.wallIndex = (sceneState.wallIndex + delta + WALL_ORDER.length) % WALL_ORDER.length;
  renderWall();
}

// 3. 黑屏轉場工具
function fadeBlackout(action) {
  if (sceneState.isTransitioning) return;
  sceneState.isTransitioning = true;
  els.blackout.classList.add("is-active");

  setTimeout(() => {
    action();
    requestAnimationFrame(() => {
      els.blackout.classList.remove("is-active");
      setTimeout(() => {
        sceneState.isTransitioning = false;
      }, 360);
    });
  }, 360);
}

// 4. 進入特寫 / 走廊（黑屏轉場）
function enterCloseup(type, imageUrl = "") {
  if (type === "door" && !sceneState.canExitDoor) {
    document.dispatchEvent(new CustomEvent("room:doorBlocked"));
    return;
  }
  const targetType = type === "door" ? "door_corridor" : type;

  fadeBlackout(() => {
    sceneState.closeup = targetType;
    els.roomStage.classList.add("is-closeup");
    els.closeupLayer.style.backgroundImage = imageUrl ? `url("${imageUrl}")` : "";
    document.dispatchEvent(new CustomEvent("room:closeupEntered", { detail: { type: targetType } }));
  });
}

// 5. 從上方限定區退出特寫（黑屏轉場回對應牆面）
function exitCloseup() {
  if (!sceneState.closeup || sceneState.isTransitioning) return;
  const returnWall = CLOSEUP_RETURN_WALL[sceneState.closeup] || "A1";
  const prevType = sceneState.closeup;

  fadeBlackout(() => {
    sceneState.wallIndex = WALL_ORDER.indexOf(returnWall);
    sceneState.closeup = null;
    els.roomStage.classList.remove("is-closeup");
    els.closeupLayer.style.backgroundImage = "";
    els.roomWallBg.style.backgroundImage = `url("${WALL_BG[returnWall]}")`;
    document.dispatchEvent(
      new CustomEvent("room:closeupExited", { detail: { from: prevType, wallId: returnWall } })
    );
  });
}

// 睜眼動畫結束後呼叫此函式進入 A1
function openRoomAtA1() {
  sceneState.wallIndex = 0;
  els.intro?.classList.add("is-hidden");
  els.roomScreen?.classList.remove("is-hidden");
  renderWall();
}

// 事件綁定
document.querySelectorAll(".nav-zone[data-turn]").forEach((btn) => {
  btn.addEventListener("click", () => turnWall(Number(btn.dataset.turn)));
});
els.exitCloseupBtn?.addEventListener("click", exitCloseup);

window.RoomSceneRouter = {
  prepareIntroWithA1,
  openRoomAtA1,
  turnWall,
  enterCloseup,
  exitCloseup,
  setCanExitDoor(val) {
    sceneState.canExitDoor = Boolean(val);
  },
  getState: () => ({ ...sceneState, wallId: currentWallId() }),
};
