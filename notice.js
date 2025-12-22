console.log("notice.js loaded");

/* ============================
   URL パラメータ取得
============================ */

const params = new URLSearchParams(location.search);
const circle = params.get("circle") || "";
const pn = params.get("pn") || "";
const number = params.get("number") || "";

/* ============================
   画面上のUI表示
============================ */

if (circle) document.getElementById("uiCircleName").textContent = circle;
if (pn) document.getElementById("uiPn").textContent = pn;
if (number) document.getElementById("uiSpace").textContent = number;

/* ============================
   テンプレ上段
============================ */

document.getElementById("tplNoticeCirclePN").textContent =
  circle && pn ? `${circle}／${pn}` : "";

document.getElementById("tplNoticeSpace").textContent = number || "";

/* ============================
   島表判定
============================ */

const islandSets = {
  "あ": ["あ","い","う","え","お"],
  "か": ["か","き","く","け","こ"],
  "さ": ["さ","し","す","せ","そ"],
  "た": ["た","ち","つ","て","と"],
  "な": ["な","に","ぬ","ね","の"]
};

const headToIslandKey = {
  "あ":"あ","い":"あ","う":"あ","え":"あ","お":"あ",
  "か":"か","き":"か","く":"か","け":"か","こ":"か",
  "さ":"さ","し":"さ","す":"さ","せ":"さ","そ":"さ",
  "た":"た","ち":"た","つ":"た","て":"た","と":"た",
  "な":"な","に":"な","ぬ":"な","ね":"な","の":"な"
};

function detectRow(num) {
  if (!num) return null;
  const head = num[0];
  return islandSets[headToIslandKey[head]] || null;
}

/* ============================
   島表生成
============================ */

function renderIslandGrid(container, rowSet, highlight) {
  if (!container) return;
  container.innerHTML = "";
  if (!rowSet) return;

  const kanaOrder = [...rowSet].reverse(); // お → え → う → い → あ
  const bases = [10, 8, 6, 4, 2];

  bases.forEach(base => {
    const rowDiv = document.createElement("div");
    rowDiv.className = "island-row";

    kanaOrder.forEach(kana => {
      const blockDiv = document.createElement("div");
      blockDiv.className = "island-block";

      const evenCode = kana + String(base).padStart(2, "0");
      const oddCode  = kana + String(base - 1).padStart(2, "0");

      const evenCell = document.createElement("div");
      evenCell.className = "island-cell";
      evenCell.textContent = evenCode;
      if (evenCode === highlight) evenCell.classList.add("highlight");

      const oddCell = document.createElement("div");
      oddCell.className = "island-cell";
      oddCell.textContent = oddCode;
      if (oddCode === highlight) oddCell.classList.add("highlight");

      blockDiv.appendChild(evenCell);
      blockDiv.appendChild(oddCell);
      rowDiv.appendChild(blockDiv);
    });

    container.appendChild(rowDiv);
  });
}

renderIslandGrid(
  document.getElementById("tplNoticeIsland"),
  detectRow(number),
  number
);

/* ============================
   画像アップロード
============================ */

const noticeImageInput = document.getElementById("noticeImageInput");
const tplNoticeImage = document.getElementById("tplNoticeImage");

if (noticeImageInput && tplNoticeImage) {
  noticeImageInput.addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) {
      tplNoticeImage.src = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      tplNoticeImage.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ============================
   生成 → プレビュー
============================ */

const generateBtn = document.getElementById("generateNoticeBtn");
const template = document.getElementById("templateNotice");
const previewModal = document.getElementById("previewModal");
const previewImage = document.getElementById("previewImage");
const saveImageBtn = document.getElementById("saveImageBtn");
const cancelPreviewBtn = document.getElementById("cancelPreviewBtn");

if (generateBtn) {
  generateBtn.addEventListener("click", () => {
    const freeText = document.getElementById("freeText").value;
    document.getElementById("tplFreeText").textContent = freeText;

    template.style.display = "block";

    html2canvas(template, { scale: 2 }).then(canvas => {
      template.style.display = "none";

      previewImage.src = canvas.toDataURL("image/png");
      previewModal.style.display = "flex";

      saveImageBtn.onclick = () => {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = "notice.png";
        link.click();
        previewModal.style.display = "none";
      };

      cancelPreviewBtn.onclick = () => {
        previewModal.style.display = "none";
      };
    });
  });
}