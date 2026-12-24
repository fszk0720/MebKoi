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

/* 一覧表：各ブロックに「あ行」のデータのみ表示 */
function renderTables() {
  const groups = ["みんなの父水", "大人の父水壱", "大人の父水弐", "大人の父水参"];
  const aKana = "あいうえお";
  document.querySelectorAll(".event-block tbody").forEach(t => t.replaceChildren());
  circleData.forEach(item => {
    const index = groups.indexOf(item.group);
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
  cardGroup.textContent = found ? found.group : "";
}
searchBtn.addEventListener("click", doSearch);
searchBox.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
clearBtn.addEventListener("click", () => {
  searchBox.value = "";
  resultCard.style.display = "none";
});
