/* ========================================== */
/* 【區塊 2】16:9 外框、背景圖與塵埃動畫設定      */
/* ========================================== */
// 1. 生成左側落地窗陽光區的飄動塵埃
(function createDustParticles() {
  const dustLayer = document.getElementById("dust-layer");
  if (!dustLayer) return;

  const dustCount = 36; // 塵埃數量，可依畫面調整

  for (let i = 0; i < dustCount; i++) {
    const dot = document.createElement("span");
    dot.className = "dust";

    // 大小：2px ~ 4.5px
    const size = (Math.random() * 2.5 + 2).toFixed(1);
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;

    // 水平位置限制在左半邊（0% ~ 52%），集中在落地窗陽光那一側
    dot.style.left = `${(Math.random() * 52).toFixed(1)}%`;
    dot.style.top = `${(Math.random() * 100).toFixed(1)}%`;

    // 最大透明度與飄動時間
    dot.style.setProperty("--max-opacity", (Math.random() * 0.45 + 0.2).toFixed(2));
    dot.style.animationDuration = `${(Math.random() * 10 + 10).toFixed(1)}s`;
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
