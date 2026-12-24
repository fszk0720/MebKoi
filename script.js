console.log("JS OK");

/* ===========================
   データ保持
=========================== */

let circleData = [];

/* ===========================
   要素取得
=========================== */

const searchBox = document.getElementById("searchBox");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");

const resultCard = document.getElementById("resultCard");
const cardPN = document.getElementById("cardPN");
const cardNumber = document.getElementById("cardNumber");



/* ===========================
   番号統一（全角→半角、ゼロ埋め）
=========================== */

function normalizeNumber(num) {
  if (!num) return "";
  num = num.replace(/[０-９]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xFEE0));
  num = num.trim();
  return num[0] + num.slice(1).padStart(2, "0");
}

/* ===========================
   CSV 読み込み
=========================== */

fetch("circle.csv")
  .then(r => r.text())
  .then(text => {
    const lines = text.trim().split("\n");
    lines[0] = lines[0].replace(/^\uFEFF/, "");
    lines.shift();

    circleData = lines.map(line => {
      const [circle, pn, number, group] = line.split(",");
      return {
        circle: circle.trim(),
        pn: pn.trim(),
        number: normalizeNumber(number.trim()),
        group: (group || "みんなの父水").trim()
      };
    });

    renderTables();
  });

const headToIslandKey = {};
const kanaRows = {"あ":"あいうえお","か":"かきくけこ","さ":"さしすせそ","た":"たちつてと","な":"なにぬねの","は":"はひふへほ","ま":"まみむめも","や":"やゆよ","ら":"らりるれろ","わ":"わをん"};
Object.entries(kanaRows).forEach(([key, chars]) => { for (const char of chars) headToIslandKey[char] = key; });

/* ===========================
   一覧表描画
=========================== */

function renderTables() {
  const groupNames = ["みんなの父水", "大人の父水壱", "大人の父水弐", "大人の父水参"];
  const rowKeys = {"あ":"a", "か":"k", "さ":"s", "た":"t", "な":"n", "は":"h", "ま":"m", "や":"y", "ら":"r", "わ":"w"};
  document.querySelectorAll(".event-block tbody").forEach(t => t.innerHTML = "");
  circleData.forEach(item => {
    const groupIndex = groupNames.indexOf(item.group);
    const key = rowKeys[headToIslandKey[item.number[0]]];
    if (groupIndex < 0 || !key) return;
    const tbody = document.getElementById(`table_${groupIndex}_${key}`);
    const tr = document.createElement("tr");
    [item.circle, item.pn, item.number].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

/* ===========================
   検索処理
=========================== */

function doSearch() {
 const keyword = searchBox.value.trim().toLowerCase();
 if (!keyword) { resultCard.style.display = "none"; return; }
 const found = circleData.find(item => item.circle.toLowerCase().includes(keyword) || item.pn.toLowerCase().includes(keyword));
 if (found) {
  cardPN.textContent = `${found.circle} ／ ${found.pn}`;
  cardNumber.textContent = normalizeNumber(found.number);
  resultCard.style.display = "block";
 } else {
  resultCard.style.display = "block";
  cardPN.textContent = "";
  cardNumber.textContent = "該当なし";
 }
}
searchBtn.addEventListener("click", doSearch);
searchBox.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
clearBtn.addEventListener("click", () => { searchBox.value = ""; resultCard.style.display = "none"; });
