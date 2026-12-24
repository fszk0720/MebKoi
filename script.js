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
const cardGroup = document.getElementById("cardGroup");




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

/* CSVをヘッダー名で読み込み、group列の実データを保持 */
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (c === "," && !quoted) { row.push(field); field = ""; }
    else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); if (row.some(v => v.trim())) rows.push(row);
      row = []; field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some(v => v.trim())) rows.push(row);
  return rows;
}
fetch("circle.csv")
  .then(r => { if (!r.ok) throw new Error(`CSV読み込み失敗: ${r.status}`); return r.text(); })
  .then(text => {
    const rows = parseCSV(text);
    const headers = (rows.shift() || []).map(v => v.replace(/^\uFEFF/, "").trim().toLowerCase());
    const col = (name, fallback) => {
      const i = headers.indexOf(name);
      return i >= 0 ? i : fallback;
    };
    const ci = col("circle", 0), pi = col("pn", 1), ni = col("number", 2);
    const gi = headers.findIndex(h => h.replace(/[\s＿_\-]/g, "") === "group");
    circleData = rows.map(row => ({
      circle: (row[ci] || "").trim(),
      pn: (row[pi] || "").trim(),
      number: normalizeNumber((row[ni] || "").trim()),
      group: (row[gi >= 0 ? gi : 3] || "").trim()
    })).filter(item => item.circle || item.pn || item.number);
    renderTables();
  })
  .catch(error => console.error(error));

/* 一覧表：各ブロックに「あ行」のデータのみ表示 */
function renderTables() {
  const groups = ["みんなの父水", "大人の父水壱", "大人の父水弐", "大人の父水参"];
  const aKana = "あいうえお";
  document.querySelectorAll(".event-block tbody").forEach(t => t.replaceChildren());
  circleData.forEach(item => {
    const index = groups.indexOf(item.group || "みんなの父水");
    if (index < 0 || !aKana.includes(item.number[0])) return;
    const tbody = document.getElementById(`table_${index}_a`);
    const tr = document.createElement("tr");
    [item.circle, item.pn, item.number].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}
function doSearch() {
  const keyword = searchBox.value.trim().toLowerCase();
  if (!keyword) { resultCard.style.display = "none"; return; }
  const found = circleData.find(item => item.circle.toLowerCase().includes(keyword) || item.pn.toLowerCase().includes(keyword));
  resultCard.style.display = "block";
  cardPN.textContent = found ? `${found.circle} ／ ${found.pn}` : "";
  cardNumber.textContent = found ? normalizeNumber(found.number) : "該当なし";
  cardGroup.textContent = found ? (found.group || "（CSVのgroupが空欄、または取得できません）") : "";
}
searchBtn.addEventListener("click", doSearch);
searchBox.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
clearBtn.addEventListener("click", () => {
  searchBox.value = "";
  resultCard.style.display = "none";
});
