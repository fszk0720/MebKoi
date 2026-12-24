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
const cardIsland = document.getElementById("cardIsland");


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

/* ===========================
   島セット
=========================== */

const islandSets = {
  "あ": ["あ","い","う","え","お"],
  "か": ["か","き","く","け","こ"],
  "さ": ["さ","し","す","せ","そ"],
  "た": ["た","ち","つ","て","と"],
  "な": ["な","に","ぬ","ね","の"],
  "は": ["は","ひ","ふ","へ","ほ"],
  "ま": ["ま","み","む","め","も"],
  "や": ["や","ゆ","よ"],
  "ら": ["ら","り","る","れ","ろ"],
  "わ": ["わ","を","ん"]
};

const headToIslandKey = {
  "あ":"あ","い":"あ","う":"あ","え":"あ","お":"あ",
  "か":"か","き":"か","く":"か","け":"か","こ":"か",
  "さ":"さ","し":"さ","す":"さ","せ":"さ","そ":"さ",
  "た":"た","ち":"た","つ":"た","て":"た","と":"た",
  "な":"な","に":"な","ぬ":"な","ね":"な","の":"な",
  "は":"は","ひ":"は","ふ":"は","へ":"は","ほ":"は",
  "ま":"ま","み":"ま","む":"ま","め":"ま","も":"ま",
  "や":"や","ゆ":"や","よ":"や",
  "ら":"ら","り":"ら","る":"ら","れ":"ら","ろ":"ら",
  "わ":"わ","を":"わ","ん":"わ"
};

function detectRow(number) {
  return islandSets[headToIslandKey[number[0]]] || null;
}

/* ===========================
   島描画（2列ずつ・逆順 お→あ）
=========================== */

function renderIsland(container, rowSet, highlight) {
  container.innerHTML = "";
  if (!rowSet) return;

  // ★ 逆順（お → あ）
  const reversed = [...rowSet].reverse();

  const table = document.createElement("table");

  // 10→8→6→4→2 の順で2つずつ
  for (let i = 10; i >= 1; i -= 2) {
    const tr = document.createElement("tr");

    reversed.forEach(kana => {
      const code1 = kana + String(i).padStart(2, "0");
      const code2 = kana + String(i - 1).padStart(2, "0");

      const td1 = document.createElement("td");
      const td2 = document.createElement("td");

      td1.textContent = code1;
      td2.textContent = code2;

      if (code1 === highlight) td1.classList.add("highlight");
      if (code2 === highlight) td2.classList.add("highlight");

      tr.appendChild(td1);
      tr.appendChild(td2);
    });

    table.appendChild(tr);
  }

  container.appendChild(table);
}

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
  const normalized = normalizeNumber(found.number);
  cardPN.textContent = `${found.circle} ／ ${found.pn}`;
  cardNumber.textContent = normalized;
  resultCard.style.display = "block";
  renderIsland(cardIsland, detectRow(normalized), normalized);
 } else {
  resultCard.style.display = "block";
  cardPN.textContent = "";
  cardNumber.textContent = "該当なし";
  cardIsland.innerHTML = "";
 }
}
searchBtn.addEventListener("click", doSearch);
searchBox.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
clearBtn.addEventListener("click", () => {
 searchBox.value = "";
 resultCard.style.display = "none";
 cardIsland.innerHTML = "";
});
