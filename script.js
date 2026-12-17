// ==========================================
// 【區塊 1】落地窗左側塵埃粒子生成
// ==========================================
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
  for (let i = 0; i < dustCount; i++) {
    const dot = document.createElement("span");
    const roll = Math.random(); // 0 ~ 1 之間的隨機數

    let size;
    let maxOpacity;

    if (roll < 0.1) {
      // 【偶爾出現】半透明超大圓光點（約 10% 機率）
      dot.className = "dust dust--orb";
      size = (Math.random() * 16 + 18).toFixed(1); // 18px ~ 34px，想更大可改到 45px 左右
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
