// ==========================================
// 【區塊 1】落地窗左側塵埃粒子生成（分三種大小）
// ==========================================
(function createDustParticles() {
  const dustLayer = document.getElementById("dust-layer");
  if (!dustLayer) return;

  const dustCount = 36;

  for (let i = 0; i < dustCount; i++) {
    const dot = document.createElement("span");
    const roll = Math.random();

    let size;
    let maxOpacity;

    if (roll < 0.1) {
      dot.className = "dust dust--orb";
      size = (Math.random() * 95 + 105).toFixed(1);
      maxOpacity = (Math.random() * 0.14 + 0.12).toFixed(2);
    } else if (roll < 0.4) {
      dot.className = "dust dust--large";
      size = (Math.random() * 3 + 5.5).toFixed(1);
      maxOpacity = (Math.random() * 0.35 + 0.25).toFixed(2);
    } else {
      dot.className = "dust dust--normal";
      size = (Math.random() * 2.5 + 2).toFixed(1);
      maxOpacity = (Math.random() * 0.45 + 0.2).toFixed(2);
    }

    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${(Math.random() * 52).toFixed(1)}%`;
    dot.style.top = `${(Math.random() * 100).toFixed(1)}%`;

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

  const LOADING_ASSETS = {
    intro: "mopload.gif",
    valet: "valetload.gif",
    maid: "maidload.gif",
  };

  window.playerRole = null;
  let loadingTimer = null;
  let isTransitioning = false;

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

  if (startBtn && roleScreen) {
    startBtn.addEventListener("click", () => {
      if (isTransitioning) return;
      playLoading(LOADING_ASSETS.intro, 1800, () => {
        roleScreen.classList.remove("is-hidden");
      });
    });
  }

  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isTransitioning) return;
      const selectedRole = btn.dataset.role;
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
  const wakeVeil = document.getElementById("wake-veil");

  const INTRO_STEPS = [
    { type: "text", content: "「熱。」", fade: true },
    { type: "text", content: "熱得頭暈目眩，汗流浹背。", fade: false },
    { type: "text", content: "在這個小房間裡，", fade: false },
    { type: "text", content: "簡直能要了命。", fade: false },
    { type: "wake" },
  ];

  let stepIndex = 0;
  let isFading = false;
  let isWaking = false;
  let fadeTimer = null;

  window.startDay1Intro = function () {
    if (!introScreen) return;
    stepIndex = 0;
    isFading = false;
    isWaking = false;

    if (introBg) {
      introBg.style.backgroundImage = "";
      introBg.classList.remove("is-visible", "is-blurry");
    }
    if (wakeVeil) {
      wakeVeil.classList.remove("is-active", "is-clearing");
    }
    if (eyelid) {
      eyelid.classList.add("is-hidden");
      eyelid.classList.remove("is-opening");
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
      void introText.offsetWidth;
      introText.textContent = step.content;

      if (step.fade) {
        isFading = true;
        introText.style.opacity = "";
        introText.style.filter = "";
        introText.classList.add("is-fade-in");

        clearTimeout(fadeTimer);
        fadeTimer = setTimeout(() => {
          isFading = false;
        }, 1400);
      } else {
        isFading = false;
        introText.style.opacity = "1";
        introText.style.filter = "none";
      }
    } else if (step.type === "wake") {
      isWaking = true;
      introText.textContent = "";

      const wallBgA1 = window.WALL_BG?.A1 || "playerroomfrontnback.PNG";

      if (introBg) {
        introBg.style.backgroundImage = `url("${wallBgA1}")`;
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

      setTimeout(() => {
        if (wakeVeil) {
          wakeVeil.classList.remove("is-active");
          wakeVeil.classList.add("is-clearing");
        }
        if (introBg) introBg.classList.remove("is-blurry");
      }, 900);

      setTimeout(() => {
        if (eyelid) eyelid.classList.add("is-hidden");
        isWaking = false;
        stepIndex++;
        showStep(stepIndex);
      }, 2250);
    }
  }

  if (introScreen) {
    introScreen.addEventListener("click", () => {
      if (isWaking) return;

      if (isFading) {
        clearTimeout(fadeTimer);
        introText.classList.remove("is-fade-in");
        introText.style.opacity = "1";
        introText.style.filter = "none";
        isFading = false;
        return;
      }

      stepIndex++;
      showStep(stepIndex);
    });
  }
})();
// ==========================================
// 【區塊 5】房間四面牆與特寫路由
// ==========================================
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
  wallIndex: 0,
  closeup: null,
  canExitDoor: false,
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

function prepareIntroWithA1() {
  if (els.introBg) {
    els.introBg.style.backgroundImage = `url("${WALL_BG.A1}")`;
    els.introBg.classList.add("is-visible", "is-blurry");
  }
}

function renderWall() {
  const wallId = currentWallId();
  sceneState.closeup = null;
  els.roomStage?.classList.remove("is-closeup");
  if (els.closeupLayer) els.closeupLayer.style.backgroundImage = "";
  if (els.roomWallBg) els.roomWallBg.style.backgroundImage = `url("${WALL_BG[wallId]}")`;
  document.dispatchEvent(new CustomEvent("room:wallChanged", { detail: { wallId } }));
}

function turnWall(delta) {
  if (sceneState.closeup || sceneState.isTransitioning) return;
  sceneState.wallIndex = (sceneState.wallIndex + delta + WALL_ORDER.length) % WALL_ORDER.length;
  renderWall();
}

function fadeBlackout(action) {
  if (sceneState.isTransitioning) return;
  sceneState.isTransitioning = true;
  els.blackout?.classList.add("is-active");
  setTimeout(() => {
    action();
    requestAnimationFrame(() => {
      els.blackout?.classList.remove("is-active");
      setTimeout(() => { sceneState.isTransitioning = false; }, 360);
    });
  }, 360);
}

function enterCloseup(type, imageUrl = "") {
  if (type === "door" && !sceneState.canExitDoor) {
    document.dispatchEvent(new CustomEvent("room:doorBlocked"));
    return;
  }
  const targetType = type === "door" ? "door_corridor" : type;
  fadeBlackout(() => {
    sceneState.closeup = targetType;
    els.roomStage?.classList.add("is-closeup");
    if (els.closeupLayer) els.closeupLayer.style.backgroundImage = imageUrl ? `url("${imageUrl}")` : "";
    document.dispatchEvent(new CustomEvent("room:closeupEntered", { detail: { type: targetType } }));
  });
}

function exitCloseup() {
  if (!sceneState.closeup || sceneState.isTransitioning) return;
  const returnWall = CLOSEUP_RETURN_WALL[sceneState.closeup] || "A1";
  const prevType = sceneState.closeup;
  fadeBlackout(() => {
    sceneState.wallIndex = WALL_ORDER.indexOf(returnWall);
    sceneState.closeup = null;
    els.roomStage?.classList.remove("is-closeup");
    if (els.closeupLayer) els.closeupLayer.style.backgroundImage = "";
    if (els.roomWallBg) els.roomWallBg.style.backgroundImage = `url("${WALL_BG[returnWall]}")`;
    document.dispatchEvent(new CustomEvent("room:closeupExited", { detail: { from: prevType, wallId: returnWall } }));
  });
}

function openRoomAtA1() {
  sceneState.wallIndex = 0;
  els.intro?.classList.add("is-hidden");
  els.roomScreen?.classList.remove("is-hidden");
  renderWall();
}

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
  setCanExitDoor(val) { sceneState.canExitDoor = Boolean(val); },
  getState: () => ({ ...sceneState, wallId: currentWallId() }),
};
