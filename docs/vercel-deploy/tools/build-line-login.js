// 「LINEログインと LIFF SDK」学生向けスライドを生成する（LIFFの設定方法.pptx と同じ見た目）。
// 範囲：① LIFF SDK の登録（組み込み）方法 ② PC ブラウザで開いたときの LINE ログインのしくみ
// 依存: pptxgenjs
// 使い方: node build-line-login.js → ../materials/line-login-liff-sdk.pptx
const path = require("path");
const pptxgen = require("pptxgenjs");

const OUT = path.join(__dirname, "..", "materials", "line-login-liff-sdk.pptx");
const APPLY_THEME = process.env.APPLY_THEME;
const THEME = {
  name: "LINE Login LIFF",
  headFontFace: "Meiryo",
  bodyFontFace: "Meiryo",
  colors: {
    dk1: "1A1A1A", lt1: "FFFFFF", dk2: "3A3A3A", lt2: "F3F3F3",
    accent1: "1E874B", accent2: "C8471B", accent3: "2DA860",
    accent4: "555555", accent5: "9A9A9A", accent6: "DDE6EF",
    hlink: "1E874B", folHlink: "C8471B",
  },
};
const G = "1E874B", G2 = "2DA860", OR = "C8471B", INK = "1A1A1A", SUB = "555555", GRAY = "9A9A9A";
const PALE = "E9F5EE", PALE2 = "CFEADA", CODEBG = "F3F3F3", LINEC = "C6C6C6", WARN = "FCEEE8";
const FONT = "Meiryo", MONO = "Consolas";
const TOTAL = 16;
const MOCK_NOTE = "画面は分かりやすく作図したイメージです。実際の画面と少し違うことがあります。";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "LINEログインと LIFF SDK";
pres.author = "ItCol";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

let page = 0;
const T = (s, text, o) => s.addText(text, { fontFace: FONT, margin: 0, isTextBox: true, valign: "top", color: INK, ...o });

// ---- 共通パーツ ----
function base(label, title, notes, prog) {
  const s = pres.addSlide();
  page++;
  s.background = { color: "FFFFFF" };
  T(s, label, { x: 0.6, y: 0.42, w: 8, h: 0.35, fontSize: 14, bold: true, color: G, objectName: "section label" });
  T(s, title, { x: 0.6, y: 0.8, w: 12.1, h: 0.6, fontSize: 26, bold: true, valign: "middle", objectName: "title" });
  T(s, `${page} / ${TOTAL}`, { x: 11.6, y: 7.0, w: 1.1, h: 0.3, fontSize: 11, color: SUB, align: "right", objectName: "page number" });
  if (prog) progress(s, prog[0], prog[1], prog[2]);
  if (notes) s.addNotes(notes);
  return s;
}
function progress(s, tag, cur, n) {
  const d = 0.3, gap = 0.08, x0 = 12.73 - n * (d + gap);
  T(s, tag, { x: x0 - 0.75, y: 0.44, w: 0.7, h: d, fontSize: 11, bold: true, color: G, align: "right", valign: "middle" });
  for (let i = 1; i <= n; i++) {
    const on = i === cur;
    s.addShape(pres.shapes.OVAL, { x: x0 + (i - 1) * (d + gap), y: 0.44, w: d, h: d, fill: { color: on ? G : "FFFFFF" }, line: { color: G, width: 1 }, objectName: `progress ${i}` });
    T(s, String(i), { x: x0 + (i - 1) * (d + gap), y: 0.44, w: d, h: d, fontSize: 11, bold: true, color: on ? "FFFFFF" : G, align: "center", valign: "middle" });
  }
}
function badge(s, x, y, n, color = OR, d = 0.36) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { color: "FFFFFF", width: 1.5 }, objectName: `badge ${n}` });
  T(s, String(n), { x, y, w: d, h: d, fontSize: d > 0.33 ? 13 : 11, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
}
// 番号つきの説明（右カラム用）
function point(s, x, y, w, n, head, body, color = OR) {
  badge(s, x, y + 0.02, n, color);
  T(s, head, { x: x + 0.5, y, w: w - 0.5, h: 0.4, fontSize: 16, bold: true, color: G, valign: "middle" });
  if (body) T(s, body, { x: x + 0.5, y: y + 0.42, w: w - 0.5, h: 0.75, fontSize: 13, color: "3A3A3A" });
}
function box(s, x, y, w, h, head, body, fill = PALE, headColor = G) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: "box " + head });
  if (head) T(s, head, { x: x + 0.22, y: y + 0.16, w: w - 0.44, h: 0.35, fontSize: 14, bold: true, color: headColor });
  if (body) T(s, body, { x: x + 0.22, y: y + 0.54, w: w - 0.44, h: h - 0.66, fontSize: 12.5, color: "3A3A3A" });
}
function code(s, x, y, w, h, lines, name, fs = 13) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: CODEBG }, line: { type: "none" }, objectName: "code " + name });
  T(s, lines.join("\n"), { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: h - 0.3, fontSize: fs, fontFace: MONO, color: INK, objectName: "code text " + name, paraSpaceAfter: 0, lineSpacingMultiple: 1.05 });
}
function note(s, text, y = 6.68) {
  T(s, text, { x: 0.6, y, w: 9, h: 0.3, fontSize: 10, color: SUB, objectName: "footnote" });
}
function arrow(s, x1, y1, x2, y2, color = G, w = 2.5) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001, flipH: x2 < x1, flipV: y2 < y1, line: { color, width: w, endArrowType: "triangle" }, objectName: "arrow" });
}
// ブラウザ風の枠（PC 画面のイメージ）
function browser(s, x, y, w, h, url, name) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: "FFFFFF" }, line: { color: LINEC, width: 1 }, objectName: "browser " + name });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.34, fill: { color: CODEBG }, line: { color: LINEC, width: 1 } });
  for (let i = 0; i < 3; i++) s.addShape(pres.shapes.OVAL, { x: x + 0.12 + i * 0.16, y: y + 0.12, w: 0.1, h: 0.1, fill: { color: LINEC }, line: { type: "none" } });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.65, y: y + 0.06, w: w - 0.8, h: 0.22, rectRadius: 0.08, fill: { color: "FFFFFF" }, line: { color: LINEC, width: 0.75 } });
  T(s, url, { x: x + 0.75, y: y + 0.06, w: w - 1.0, h: 0.22, fontSize: 9, color: SUB, valign: "middle", fontFace: MONO });
}
function field(s, x, y, w, label, val) {
  T(s, label, { x, y, w, h: 0.22, fontSize: 9, color: SUB });
  s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.24, w, h: 0.32, fill: { color: "FFFFFF" }, line: { color: LINEC, width: 1 } });
  if (val) T(s, val, { x: x + 0.08, y: y + 0.24, w: w - 0.16, h: 0.32, fontSize: 10, color: GRAY, valign: "middle" });
}
function btn(s, x, y, w, h, text, fill = G2, color = "FFFFFF") {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: fill }, line: fill === "FFFFFF" ? { color: LINEC, width: 1 } : { type: "none" }, objectName: "button " + text });
  T(s, text, { x, y, w, h, fontSize: 11, bold: true, color, align: "center", valign: "middle" });
}
function hl(s, x, y, w, h, n) { // 強調の赤枠＋番号
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { type: "none" }, line: { color: OR, width: 2.25 }, objectName: `highlight ${n}` });
  if (n) badge(s, x - 0.16, y - 0.18, n, OR, 0.3);
}

// =====================================================================
// 1. 表紙
let s = pres.addSlide(); page++;
T(s, "LINE Developers × LIFF", { x: 0.6, y: 0.95, w: 7, h: 0.35, fontSize: 14, bold: true, color: G });
T(s, "LINEログインと LIFF SDK", { x: 0.6, y: 1.35, w: 7.4, h: 0.8, fontSize: 34, bold: true, valign: "middle" });
T(s, "SDK の入れ方と、PC ブラウザでログインするしくみ", { x: 0.6, y: 2.25, w: 7.4, h: 0.5, fontSize: 18, color: "3A3A3A", valign: "middle" });
T(s, "「LIFFの設定方法」で作った LIFF アプリに SDK を組み込み、\nPC の Chrome などで開いたときのログインの流れを学びます", { x: 0.6, y: 2.95, w: 7.4, h: 0.7, fontSize: 13, color: SUB });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 4.1, w: 7.4, h: 2.25, rectRadius: 0.12, fill: { color: PALE }, line: { type: "none" }, objectName: "prereq box" });
[["前提", "「LIFFの設定方法」の手順 1〜6 が終わっていて、\n自分の LIFF ID が分かる"], ["用意する物", "パソコン（Chrome か Edge）と、スマートフォンの LINE"], ["例の LIFF ID", "1234567890-AbcdEfgh（自分の ID に置き換える）"]].forEach(([k, v], i) => {
  T(s, k, { x: 0.85, y: 4.32 + i * 0.68, w: 1.6, h: 0.55, fontSize: 13, bold: true, color: G });
  T(s, v, { x: 2.5, y: 4.32 + i * 0.68, w: 5.3, h: 0.6, fontSize: 12.5, color: "3A3A3A" });
});
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.45, y: 0.9, w: 4.3, h: 5.45, rectRadius: 0.15, fill: { color: PALE }, line: { type: "none" }, objectName: "scope panel" });
T(s, "この資料でやること", { x: 8.75, y: 1.1, w: 3.8, h: 0.4, fontSize: 15, bold: true, color: G });
T(s, "A　SDK の登録", { x: 8.75, y: 1.65, w: 3.8, h: 0.35, fontSize: 13, bold: true, color: OR });
["入れ方は 2 通り", "CDN で入れる", "npm で入れる", "liff.init() のルール"].forEach((t, i) => { badge(s, 8.8, 2.08 + i * 0.5, i + 1, G, 0.32); T(s, t, { x: 9.3, y: 2.08 + i * 0.5, w: 3.3, h: 0.32, fontSize: 13, valign: "middle" }); });
T(s, "B　PC ブラウザでのログイン", { x: 8.75, y: 4.2, w: 3.8, h: 0.35, fontSize: 13, bold: true, color: OR });
["PC で開くと何が起きる？", "ログインの流れ", "ログイン画面・同意画面", "コードと設定のポイント"].forEach((t, i) => { badge(s, 8.8, 4.63 + i * 0.42, i + 1, G, 0.3); T(s, t, { x: 9.3, y: 4.63 + i * 0.42, w: 3.3, h: 0.3, fontSize: 12.5, valign: "middle" }); });
note(s, "2026 年 12 月の LINE Developers の公式ドキュメント（LIFF・LINEログイン）をもとに作成しました。", 6.62);
s.addNotes("今日は LIFF アプリを「プログラムから使う」ための 2 つのことだけを扱います。A は SDK、つまり LINE が用意したプログラムを自分のページに組み込む方法。B は、その LIFF アプリを PC のブラウザで開いたときに、LINE ログインがどう動くかです。LIFF アプリの登録や LIFF ID の確認は「LIFFの設定方法」で済ませておいてください。");

// 2. LIFF は LINEログインの中にある
s = base("はじめに", "LIFF は「LINEログイン」チャネルの中にある",
  "LIFF アプリは LINE ログインのチャネルの LIFF タブに登録しました。つまり LIFF のログインは中身が LINE ログインそのものです。違うのは、LIFF SDK が LINE ログインの面倒な部分を代わりにやってくれること。自分でログイン画面や認可のやり取りを作る必要はありません。");
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.7, w: 7.0, h: 4.75, rectRadius: 0.1, fill: { color: "FFFFFF" }, line: { color: LINEC, width: 1.25 }, objectName: "provider" });
T(s, "プロバイダー　yamada-class", { x: 0.85, y: 1.85, w: 6.5, h: 0.35, fontSize: 13, bold: true, color: SUB });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.9, y: 2.35, w: 6.4, h: 3.85, rectRadius: 0.1, fill: { color: PALE }, line: { color: G, width: 1.5 }, objectName: "line login channel" });
T(s, "LINE ログインのチャネル　練習用LIFF", { x: 1.15, y: 2.5, w: 6, h: 0.35, fontSize: 14, bold: true, color: G });
["チャネル基本設定", "LINE ログイン設定", "LIFF", "権限設定"].forEach((t, i) => {
  const on = t === "LIFF";
  s.addShape(pres.shapes.RECTANGLE, { x: 1.15 + i * 1.5, y: 3.0, w: 1.42, h: 0.38, fill: { color: on ? "FFFFFF" : PALE2 }, line: { color: on ? G : PALE2, width: 1 } });
  T(s, t, { x: 1.15 + i * 1.5, y: 3.0, w: 1.42, h: 0.38, fontSize: 10.5, bold: on, color: on ? G : SUB, align: "center", valign: "middle" });
});
s.addShape(pres.shapes.RECTANGLE, { x: 1.15, y: 3.38, w: 5.9, h: 2.55, fill: { color: "FFFFFF" }, line: { color: G, width: 1 }, objectName: "liff tab" });
T(s, "LIFF アプリ", { x: 1.4, y: 3.55, w: 3, h: 0.3, fontSize: 12, bold: true });
[["LIFF ID", "1234567890-AbcdEfgh"], ["LIFF URL", "https://liff.line.me/1234567890-AbcdEfgh"], ["エンドポイント URL", "https://example.com/"]].forEach(([k, v], i) => {
  T(s, k, { x: 1.4, y: 4.0 + i * 0.6, w: 1.9, h: 0.4, fontSize: 11, color: SUB, valign: "middle" });
  T(s, v, { x: 3.25, y: 4.0 + i * 0.6, w: 3.7, h: 0.4, fontSize: 11, fontFace: MONO, valign: "middle" });
});
hl(s, 1.3, 3.95, 5.65, 0.5, 1);
point(s, 8.1, 1.75, 4.7, 1, "LIFF ID が SDK の「鍵」", "liff.init() に渡すのはこの番号。\nSDK はこれでチャネルを見分ける");
point(s, 8.1, 3.0, 4.7, 2, "ログインの中身は LINEログイン", "ログイン画面・同意画面は LINE が出す。\n自分で作らなくてよい");
point(s, 8.1, 4.25, 4.7, 3, "SDK が流れを代わりにやる", "liff.login() を呼ぶだけで、\nLINEログインの手続きが進む");
box(s, 8.1, 5.3, 4.65, 1.2, "これから新しく作るなら", "新しい LIFF アプリは「LINEミニアプリ」\nとして作るのが推奨（SDK は同じ）");

// 3. 開く場所で変わる
s = base("はじめに", "開く場所で、ログインのしかたが変わる",
  "同じ LIFF アプリでも、スマートフォンの LINE の中、つまり LIFF ブラウザで開くと、liff.init() を呼んだ時点で自動でログインされます。一方、PC の Chrome や Edge などの外部ブラウザで開くと、ログインしていない状態から始まるので、liff.login() で LINE のログイン画面へ案内する必要があります。どちらで開いているかは liff.isInClient() で分かります。後半の B はこの PC ブラウザの場合の話です。");
const env = [
  ["LIFF ブラウザ", "スマートフォンの LINE の中", ["liff.init() だけで自動でログイン", "liff.login() は使えない（いらない）", "LINE らしい機能もすべて使える"], G],
  ["外部ブラウザ（PC など）", "Chrome・Edge・Safari・Firefox", ["liff.init() のあと「未ログイン」のことがある", "liff.login() で LINE のログイン画面へ", "一部の機能は使えない（例：scanCode）"], OR],
];
env.forEach(([h, sub, items, col], i) => {
  const x = 0.6 + i * 6.2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: 5.9, h: 3.4, rectRadius: 0.12, fill: { color: i ? WARN : PALE }, line: { type: "none" }, objectName: "env " + h });
  T(s, h, { x: x + 0.3, y: 1.95, w: 5.3, h: 0.45, fontSize: 20, bold: true, color: col });
  T(s, sub, { x: x + 0.3, y: 2.45, w: 5.3, h: 0.35, fontSize: 13, color: SUB });
  items.forEach((t, k) => { badge(s, x + 0.3, 3.0 + k * 0.65, k + 1, col, 0.32); T(s, t, { x: x + 0.8, y: 3.0 + k * 0.65, w: 4.9, h: 0.34, fontSize: 14, valign: "middle" }); });
});
code(s, 0.6, 5.4, 6.4, 1.1, ["liff.isInClient()", "// true  … LIFF ブラウザ", "// false … 外部ブラウザ か LINE 内ブラウザ"], "isInClient", 12.5);
box(s, 7.25, 5.4, 5.45, 1.1, "この資料の後半（B）", "PC ブラウザ ＝ 外部ブラウザで開いたときの、ログインのしくみを説明します");

// 4. SDK 入れ方 2 通り
s = base("A-1　SDK の入れ方", "SDK の入れ方は 2 通り。どちらも中身は同じ",
  "LIFF SDK を自分のページに入れる方法は 2 つあります。HTML に script タグを 1 行書く CDN 方式と、npm でパッケージとして入れる方式です。HTML だけで作る練習なら CDN、React や Vite などビルドして作るアプリなら npm が向いています。どちらでも使える機能は同じで、そのあと必ず liff.init() を呼びます。", ["SDK", 1, 4]);
[["CDN", "HTML に <script> を 1 行書く", ["HTML / JS だけのページ", "すぐに試したいとき", "「LIFFの設定方法」の p.17 と同じ"], G],
 ["npm", "パッケージとしてインストール", ["React・Vue・Vite などで作るとき", "import liff from \"@line/liff\"", "バージョンを package.json で管理"], OR]].forEach(([h, sub, items, col], i) => {
  const x = 0.6 + i * 6.2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: 5.9, h: 3.3, rectRadius: 0.12, fill: { color: "FFFFFF" }, line: { color: col, width: 2 }, objectName: "way " + h });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: 2.0, w: 1.4, h: 0.55, rectRadius: 0.1, fill: { color: col }, line: { type: "none" } });
  T(s, h, { x: x + 0.3, y: 2.0, w: 1.4, h: 0.55, fontSize: 18, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  T(s, sub, { x: x + 1.9, y: 2.0, w: 3.8, h: 0.55, fontSize: 15, bold: true, valign: "middle" });
  T(s, "向いている場面", { x: x + 0.3, y: 2.85, w: 5, h: 0.3, fontSize: 12, bold: true, color: SUB });
  items.forEach((t, k) => T(s, "・" + t, { x: x + 0.3, y: 3.25 + k * 0.52, w: 5.4, h: 0.45, fontSize: 14, valign: "middle", fontFace: t.startsWith("import") ? MONO : FONT }));
});
arrow(s, 6.65, 5.2, 6.65, 5.6, GRAY, 2);
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 3.2, y: 5.65, w: 6.9, h: 0.75, rectRadius: 0.1, fill: { color: PALE }, line: { type: "none" }, objectName: "then init" });
T(s, [{ text: "どちらも次に ", options: {} }, { text: "liff.init({ liffId })", options: { fontFace: MONO, bold: true, color: G } }, { text: " を呼んで使い始める", options: {} }], { x: 3.4, y: 5.65, w: 6.5, h: 0.75, fontSize: 15, align: "center", valign: "middle" });

// 5. CDN
s = base("A-2　CDN で入れる", "CDN なら、script タグを 1 行書くだけ",
  "CDN 方式では、LINE が公開している sdk.js を script タグで読み込みます。edge/2 のパスは、LIFF v2 の最新版に自動で更新されます。versions の後ろにバージョンを書いた固定パスは、自分で URL を変えるまで同じバージョンを使い続けます。授業の練習なら edge/2、動作を変えたくない本番なら固定パスがおすすめです。charset=utf-8 も付けておきましょう。", ["SDK", 2, 4]);
T(s, "いつも最新の v2 を使う（エッジパス）", { x: 0.6, y: 1.7, w: 7.4, h: 0.35, fontSize: 13, bold: true, color: G });
code(s, 0.6, 2.08, 7.4, 1.05, ['<script charset="utf-8"', '  src="https://static.line-scdn.net/liff/edge/2/sdk.js">', "</script>"], "edge", 13);
T(s, "バージョンを固定する（固定パス）", { x: 0.6, y: 3.35, w: 7.4, h: 0.35, fontSize: 13, bold: true, color: G });
code(s, 0.6, 3.73, 7.4, 1.05, ['<script charset="utf-8"', '  src="https://static.line-scdn.net/liff/edge/versions/2.31.1/sdk.js">', "</script>"], "fixed", 11);
code(s, 0.6, 5.0, 7.4, 1.4, ["<script>", '  liff.init({ liffId: "1234567890-AbcdEfgh" })', "    .then(() => { /* ここで LIFF の機能を使う */ })", "    .catch((err) => console.log(err.code, err.message));", "</script>"], "init", 12);
badge(s, 0.42, 2.0, 1); badge(s, 0.42, 3.65, 2); badge(s, 0.42, 4.92, 3);
point(s, 8.5, 1.75, 4.3, 1, "edge/2 は自動で最新に", "v2 の新しい機能・修正が\n自動で入る（練習向き）");
point(s, 8.5, 3.15, 4.3, 2, "versions/○.○.○ は固定", "URL を変えるまで同じ版。\n動きが変わらない（本番向き）");
point(s, 8.5, 4.55, 4.3, 3, "読み込んだあとに init", "SDK の script より下に書く。\nliffId は自分の LIFF ID");
note(s, "2.31.1 は公式ドキュメントの例です。固定するときは、そのときの版を「リリースノート」で確認します。");

// 6. npm
s = base("A-3　npm で入れる", "npm なら、install して import する",
  "ビルドして作るアプリでは npm を使います。npm install で @line/liff を入れ、import liff from @line/liff で読み込みます。使い方は CDN と同じで、liff.init に LIFF ID を渡します。注意点は、window.liff を自分で宣言したり書き換えたりしないこと。SDK の動きがおかしくなります。", ["SDK", 3, 4]);
s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 1.75, w: 7.4, h: 0.95, fill: { color: "2B2B2B" }, line: { type: "none" }, objectName: "terminal" });
T(s, "$ npm install --save @line/liff", { x: 0.85, y: 1.75, w: 7, h: 0.95, fontSize: 15, fontFace: MONO, color: "FFFFFF", valign: "middle" });
T(s, "src/main.js", { x: 0.6, y: 2.95, w: 4, h: 0.3, fontSize: 12, bold: true, color: SUB, fontFace: MONO });
code(s, 0.6, 3.3, 7.4, 2.6, ['import liff from "@line/liff";', "", "liff", '  .init({ liffId: "1234567890-AbcdEfgh" })', "  .then(() => {", "    // ここで LIFF の機能を使う", "  })", "  .catch((err) => console.log(err.code, err.message));"], "npm", 13);
badge(s, 0.42, 1.67, 1); badge(s, 0.42, 3.22, 2); badge(s, 0.42, 3.95, 3);
point(s, 8.5, 1.75, 4.3, 1, "インストールする", "プロジェクトのフォルダで実行。\npackage.json に記録される");
point(s, 8.5, 3.05, 4.3, 2, "import で読み込む", "名前は liff。\nscript タグはいらない");
point(s, 8.5, 4.35, 4.3, 3, "init は CDN と同じ", "LIFF ID を渡して初期化");
box(s, 8.5, 5.4, 4.25, 1.05, "window.liff はさわらない", "自分で宣言・上書きしない。\nimport した liff を使う", WARN, OR);

// 7. liff.init ルール
s = base("A-4　liff.init() のルール", "liff.init() は 3 つのルールを守って呼ぶ",
  "liff.init はログインの入り口でもあるので、ルールを守らないとログインがうまく動きません。1 つ目、ページを開くたびに毎回呼ぶ。同じアプリ内の別ページに移っても、そのページでまた呼びます。2 つ目、エンドポイント URL と同じか、その下の階層で呼ぶ。3 つ目、URL を変える処理は init が終わってから。then の中でやります。isInClient や getOS など一部のメソッドは init の前でも使えます。", ["SDK", 4, 4]);
const rules = [["ページを開くたびに毎回", "同じアプリ内で別のページに\n移っても、そのページで\nもう一度 liff.init()"],
  ["エンドポイント URL 以下で", ""],
  ["URL を変えるのは then の中", "location の書き換え、\nhistory.pushState、\nサーバーの 301 / 302 は\ninit が終わってから"]];
rules.forEach(([h, b], i) => {
  const x = 0.6 + i * 4.1;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: 3.85, h: 4.2, rectRadius: 0.12, fill: { color: PALE }, line: { type: "none" }, objectName: "rule " + (i + 1) });
  badge(s, x + 0.25, 1.98, i + 1);
  T(s, h, { x: x + 0.75, y: 1.95, w: 3.0, h: 0.45, fontSize: 15, bold: true, color: G, valign: "middle" });
  if (b) T(s, b, { x: x + 0.3, y: 2.65, w: 3.3, h: 2.6, fontSize: 14, color: "3A3A3A" });
});
// ルール2の表
T(s, "エンドポイント URL が\nhttps://example.com/path1/ のとき", { x: 4.95, y: 2.55, w: 3.4, h: 0.6, fontSize: 11.5, color: SUB });
[["example.com/", "×"], ["example.com/path1/", "○"], ["example.com/path1/language/", "○"], ["example.com/path2/", "×"]].forEach(([u, ok], k) => {
  const y = 3.3 + k * 0.58;
  s.addShape(pres.shapes.RECTANGLE, { x: 4.95, y, w: 3.4, h: 0.5, fill: { color: "FFFFFF" }, line: { color: PALE2, width: 1 } });
  T(s, u, { x: 5.05, y, w: 2.75, h: 0.5, fontSize: 10.5, fontFace: MONO, valign: "middle" });
  T(s, ok, { x: 7.8, y, w: 0.45, h: 0.5, fontSize: 16, bold: true, color: ok === "○" ? G : OR, align: "center", valign: "middle" });
});
T(s, "init の前でも使える：liff.isInClient()　liff.getOS()　liff.getAppLanguage()　liff.ready　など", { x: 0.6, y: 6.15, w: 12.1, h: 0.35, fontSize: 12.5, color: SUB });

// 8. PC で開くと
s = base("B-1　PC で開くと何が起きる？", "PC では、LIFF URL がふつうの Web ページとして開く",
  "PC で LIFF URL を開くとどうなるかを見ます。liff.line.me は LINE の LIFF サーバーです。LIFF サーバーは、コンソールに登録したエンドポイント URL へブラウザを転送します。これが 1 次リダイレクト先です。LIFF ブラウザはスマートフォンの LINE にしかないので、PC では Chrome などでそのまま開きます。この時点ではまだ LINE にログインしていません。", ["PC", 1, 7]);
const flow = [["PC のブラウザ", "LIFF URL を開く", "https://liff.line.me/\n1234567890-AbcdEfgh", "FFFFFF", G], ["LIFF サーバー", "LINE が用意", "エンドポイント URL を\n調べて転送", WARN, OR], ["自分のページ", "エンドポイント URL", "https://example.com/\n（1 次リダイレクト先）", PALE, G]];
flow.forEach(([h, sub, b, fill, col], i) => {
  const x = 0.6 + i * 2.85;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.85, w: 2.4, h: 2.3, rectRadius: 0.12, fill: { color: fill }, line: { color: col, width: 1.5 }, objectName: "flow " + h });
  T(s, h, { x: x + 0.15, y: 2.0, w: 2.1, h: 0.4, fontSize: 14, bold: true, color: col, align: "center" });
  T(s, sub, { x: x + 0.15, y: 2.4, w: 2.1, h: 0.3, fontSize: 11, color: SUB, align: "center" });
  T(s, b, { x: x + 0.1, y: 2.85, w: 2.2, h: 1.1, fontSize: 10.5, fontFace: b.startsWith("http") ? MONO : FONT, align: "center" });
  if (i < 2) arrow(s, x + 2.45, 3.0, x + 2.8, 3.0);
});
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 4.45, w: 8.1, h: 1.95, rectRadius: 0.12, fill: { color: "FFFFFF" }, line: { color: LINEC, width: 1 }, objectName: "then on page" });
T(s, "自分のページでは…", { x: 0.85, y: 4.6, w: 5, h: 0.35, fontSize: 13, bold: true, color: G });
T(s, [{ text: "liff.init()", options: { fontFace: MONO, bold: true } }, { text: " を実行 → 2 次リダイレクト先（LIFF URL に付けたパスなど）へ移動 → ページを表示\nこの時点ではまだ ", options: {} }, { text: "ログインしていない", options: { bold: true, color: OR } }, { text: "（liff.isLoggedIn() が false）", options: { fontFace: FONT } }], { x: 0.85, y: 5.05, w: 7.7, h: 1.2, fontSize: 13.5 });
point(s, 9.1, 1.8, 3.7, 1, "転送するのは LIFF サーバー", "登録した エンドポイント URL\nへブラウザを送る");
point(s, 9.1, 3.2, 3.7, 2, "PC に LIFF ブラウザはない", "LIFF ブラウザはスマホの\nLINE だけ。PC は Chrome など");
point(s, 9.1, 4.6, 3.7, 3, "だからログインが必要", "次のページの流れで\nLINE ログインする");

// 9. ログインの流れ
s = base("B-2　ログインの流れ", "PC のログインは「init → login → もう一度 init」",
  "PC でのログイン全体の流れです。緑が自分のページ、オレンジが LINE 側です。ページを開いて liff.init。isLoggedIn が false なら liff.login を呼びます。するとブラウザは LINE のログイン画面に移り、ユーザーがログインして、渡す情報に同意します。終わると redirectUri、指定しなければエンドポイント URL に戻ってきます。戻ってきたページでもう一度 liff.init を呼ぶと、今度はログイン済みになり、プロフィールなどが使えます。", ["PC", 2, 7]);
const steps = [["ページを開く", "example.com", 0], ["liff.init()", "SDK を準備", 0], ["isLoggedIn()", "→ false", 0], ["liff.login()", "ログインへ", 0],
  ["LINE ログイン画面", "access.line.me", 1], ["同意画面", "渡す情報を許可", 1], ["redirectUri に戻る", "自分のページ", 0], ["もう一度 liff.init()", "→ ログイン済み！", 0]];
steps.forEach(([lbl, sub, line], i) => {
  const row = i < 4 ? 0 : 1, col = row ? 7 - i : i;
  const x = 0.6 + col * 3.1, y = row ? 4.35 : 1.95, w = 2.65, h = 1.45;
  const c = line ? OR : G;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: line ? WARN : PALE }, line: { color: c, width: 1.5 }, objectName: `step ${i + 1}` });
  badge(s, x + 0.15, y + 0.15, i + 1, c, 0.34);
  T(s, lbl, { x: x + 0.15, y: y + 0.55, w: w - 0.3, h: 0.4, fontSize: 14.5, bold: true, align: "center", fontFace: lbl.includes("()") ? MONO : FONT });
  T(s, sub, { x: x + 0.15, y: y + 0.95, w: w - 0.3, h: 0.35, fontSize: 12, color: SUB, align: "center" });
  if (i < 3) arrow(s, x + w + 0.05, y + h / 2, x + 3.05, y + h / 2);
  if (i >= 4 && i < 7) arrow(s, x - 0.05, y + h / 2, x - 0.4, y + h / 2);
});
arrow(s, 0.6 + 3 * 3.1 + 1.32, 3.45, 0.6 + 3 * 3.1 + 1.32, 4.3); // 4 → 5
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 6.05, w: 0.3, h: 0.25, rectRadius: 0.05, fill: { color: PALE }, line: { color: G, width: 1 } });
T(s, "自分のページ（自分のコード）", { x: 1.0, y: 6.02, w: 3.5, h: 0.3, fontSize: 12, valign: "middle" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.5, y: 6.05, w: 0.3, h: 0.25, rectRadius: 0.05, fill: { color: WARN }, line: { color: OR, width: 1 } });
T(s, "LINE 側（自分では作らない）", { x: 4.9, y: 6.02, w: 3.5, h: 0.3, fontSize: 12, valign: "middle" });
T(s, "取り消し・エラーのときは catch（errorCallback）へ", { x: 8.3, y: 6.02, w: 4.4, h: 0.3, fontSize: 12, color: OR, align: "right", valign: "middle" });

// 10. ログイン画面 3 種類
s = base("B-3　ログイン画面", "PC のログイン画面は、状況によって 3 種類",
  "liff.login で LINE のログイン画面に移ると、PC では 3 種類の画面のどれかが出ます。初めてなら、メールアドレスとパスワードでログインする画面か、QR コードをスマートフォンの LINE で読み取る画面です。前にこのブラウザで LINE ログインしたことがあれば、access.line.me のクッキーが残っていて、「次のアカウントでログイン」とボタン 1 つの画面になります。スマートフォンで出る自動ログインは、PC 版 LINE では動きません。", ["PC", 3, 7]);
const mocks = ["メールアドレスログイン", "QR コードログイン", "シングルサインオン（SSO）"];
mocks.forEach((m, i) => {
  const x = 0.6 + i * 4.1, y = 1.7, w = 3.85, h = 3.4;
  browser(s, x, y, w, h, "https://access.line.me/…", m);
  s.addShape(pres.shapes.RECTANGLE, { x: x + 1.42, y: y + 0.5, w: 1.0, h: 0.32, fill: { color: "06C755" }, line: { type: "none" } });
  T(s, "LINE", { x: x + 1.42, y: y + 0.5, w: 1.0, h: 0.32, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  if (i === 0) {
    field(s, x + 0.45, y + 0.98, w - 0.9, "", "メールアドレス");
    field(s, x + 0.45, y + 1.45, w - 0.9, "", "パスワード");
    btn(s, x + 0.45, y + 2.15, w - 0.9, 0.38, "ログイン");
    T(s, "QR コードログイン", { x: x + 0.45, y: y + 2.7, w: w - 0.9, h: 0.3, fontSize: 10, color: G, align: "center", underline: true });
  } else if (i === 1) {
    const qx = x + 1.32, qy = y + 0.98, q = 1.2, cells = 7, cs = q / cells;
    s.addShape(pres.shapes.RECTANGLE, { x: qx, y: qy, w: q, h: q, fill: { color: "FFFFFF" }, line: { color: INK, width: 1 }, objectName: "qr" });
    const pat = ["1110111", "1010100", "1110101", "0001010", "1110110", "1010001", "1110111"];
    pat.forEach((r, ry) => [...r].forEach((c, cx) => { if (c === "1") s.addShape(pres.shapes.RECTANGLE, { x: qx + cx * cs, y: qy + ry * cs, w: cs, h: cs, fill: { color: INK }, line: { type: "none" } }); }));
    T(s, "スマートフォンの LINE で\nQR コードを読み取る", { x: x + 0.3, y: y + 2.3, w: w - 0.6, h: 0.55, fontSize: 10.5, color: SUB, align: "center" });
    T(s, "メールアドレスでログイン", { x: x + 0.45, y: y + 2.9, w: w - 0.9, h: 0.3, fontSize: 10, color: G, align: "center", underline: true });
  } else {
    T(s, "次のアカウントでログイン", { x: x + 0.3, y: y + 1.0, w: w - 0.6, h: 0.3, fontSize: 11, color: SUB, align: "center" });
    s.addShape(pres.shapes.OVAL, { x: x + w / 2 - 0.3, y: y + 1.38, w: 0.6, h: 0.6, fill: { color: PALE2 }, line: { type: "none" } });
    T(s, "山田 太郎", { x: x + 0.3, y: y + 2.05, w: w - 0.6, h: 0.3, fontSize: 12, bold: true, align: "center" });
    btn(s, x + 0.45, y + 2.5, w - 0.9, 0.38, "ログイン");
  }
  const when = ["初めてのとき（最初に出る画面）", "初めてのとき（メール画面から切り替え）", "前にこのブラウザでログインしたとき"][i];
  badge(s, x, y + h + 0.2, i + 1);
  T(s, m, { x: x + 0.45, y: y + h + 0.18, w: w - 0.45, h: 0.4, fontSize: 14, bold: true, color: G, valign: "middle" });
  T(s, when, { x: x + 0.45, y: y + h + 0.6, w: w - 0.45, h: 0.55, fontSize: 12, color: "3A3A3A" });
});
box(s, 0.6, 6.0, 12.1, 0.52, "", "");
T(s, [{ text: "SSO は access.line.me の Cookie を使う。", options: { bold: true, color: G } }, { text: "　「自動ログイン」（操作なし）はスマートフォン用で、PC 版 LINE では動きません。", options: {} }], { x: 0.85, y: 6.0, w: 11.7, h: 0.52, fontSize: 13, valign: "middle" });
note(s, MOCK_NOTE);

// 11. 同意画面
s = base("B-4　同意画面", "ログインのあと、渡す情報を同意画面で許可してもらう",
  "ログインすると、初回は同意画面が出ます。ここでユーザーが、LIFF アプリに渡す情報を許可します。何を求めるかは、LIFF アプリの設定の Scope で選びます。profile は getProfile、openid は ID トークン、email はメールアドレスで、email は事前に申請が必要です。ユーザーがキャンセルすることもあるので、ログインしていない状態でもページが壊れないように作りましょう。", ["PC", 4, 7]);
browser(s, 0.6, 1.7, 4.6, 4.75, "https://access.line.me/…", "consent");
T(s, "練習用LIFF", { x: 0.85, y: 2.2, w: 4.1, h: 0.4, fontSize: 15, bold: true, align: "center" });
T(s, "このサービスは以下の情報へのアクセスを\n求めています", { x: 0.85, y: 2.65, w: 4.1, h: 0.5, fontSize: 10.5, color: SUB, align: "center" });
[["メインプロフィール情報", "必須"], ["あなたの内部識別子", "必須"], ["メールアドレス", ""]].forEach(([t, req], k) => {
  const y = 3.35 + k * 0.5;
  s.addShape(pres.shapes.RECTANGLE, { x: 0.95, y, w: 3.9, h: 0.42, fill: { color: "FFFFFF" }, line: { color: LINEC, width: 0.75 } });
  T(s, t, { x: 1.05, y, w: 2.7, h: 0.42, fontSize: 11, valign: "middle" });
  T(s, req, { x: 4.05, y, w: 0.7, h: 0.42, fontSize: 10, color: SUB, valign: "middle", align: "right" });
});
btn(s, 0.95, 5.05, 3.9, 0.45, "許可する");
hl(s, 0.88, 3.28, 4.04, 1.58, 1);
hl(s, 0.88, 4.98, 4.04, 0.59, 2);
T(s, "LIFF アプリの Scope と、使えるメソッド", { x: 5.7, y: 1.75, w: 7, h: 0.35, fontSize: 14, bold: true, color: G });
[["profile", "liff.getProfile()", "表示名・アイコン"], ["openid", "liff.getIDToken()", "ユーザー ID（ID トークン）"], ["email", "liff.getDecodedIDToken()", "メールアドレス（申請が必要）"]].forEach(([sc, m, d], k) => {
  const y = 2.2 + k * 0.62;
  s.addShape(pres.shapes.RECTANGLE, { x: 5.7, y, w: 7.0, h: 0.54, fill: { color: k % 2 ? "FFFFFF" : PALE }, line: { type: "none" } });
  T(s, sc, { x: 5.85, y, w: 1.2, h: 0.54, fontSize: 13, bold: true, fontFace: MONO, color: G, valign: "middle" });
  T(s, m, { x: 7.05, y, w: 3.0, h: 0.54, fontSize: 12, fontFace: MONO, valign: "middle" });
  T(s, d, { x: 10.05, y, w: 2.6, h: 0.54, fontSize: 12, color: SUB, valign: "middle" });
});
point(s, 5.7, 4.25, 3.4, 1, "何を求めるかは Scope", "コンソールの LIFF アプリ\n設定で選ぶ");
point(s, 9.3, 4.25, 3.4, 2, "キャンセルされることも", "catch に入る。未ログインでも\nページが壊れないように");
note(s, MOCK_NOTE);

// 12. コード
s = base("B-5　コード", "PC 対応のコードは、isLoggedIn() で分けるだけ",
  "PC に対応したコードの例です。init が終わったら isLoggedIn で分けます。LIFF ブラウザならここは true なので、そのままプロフィールを使えます。PC でまだログインしていなければ、ログインボタンを見せて、押されたら liff.login を呼びます。ログアウトは liff.logout のあとページを再読み込みします。", ["PC", 5, 7]);
code(s, 0.6, 1.7, 7.7, 4.8, [
  'liff.init({ liffId: "1234567890-AbcdEfgh" })',
  "  .then(() => {",
  "    if (!liff.isLoggedIn()) {",
  "      // PC ブラウザで、まだログインしていない",
  "      loginBtn.hidden = false;",
  "      loginBtn.onclick = () => liff.login();",
  "      return;",
  "    }",
  "    // ログイン済み（LIFF ブラウザ / ログイン後の PC）",
  "    return liff.getProfile().then((p) => {",
  "      nameArea.textContent = p.displayName;",
  "    });",
  "  })",
  "  .catch((err) => console.log(err.code, err.message));",
  "",
  "logoutBtn.onclick = () => {",
  "  liff.logout();",
  "  window.location.reload();",
  "};"], "full", 12);
badge(s, 0.42, 2.2, 1); badge(s, 0.42, 2.85, 2); badge(s, 0.42, 3.8, 3); badge(s, 0.42, 5.4, 4);
point(s, 8.75, 1.75, 4.0, 1, "init のあとで判定", "isLoggedIn() は init が\n終わってから使う");
point(s, 8.75, 2.95, 4.0, 2, "ボタンで liff.login()", "引数なしならエンドポイント\nURL に戻ってくる");
point(s, 8.75, 4.15, 4.0, 3, "ログイン済みなら使う", "getProfile() で表示名など");
point(s, 8.75, 5.2, 4.0, 4, "ログアウト", "logout() → 再読み込み");

// 13. withLoginOnExternalBrowser
s = base("B-6　自動でログイン画面へ", "開いてすぐログインさせるなら withLoginOnExternalBrowser",
  "ボタンを押させずに、PC で開いたらすぐ LINE のログイン画面に行かせたい場合は、init のオプション withLoginOnExternalBrowser を true にします。外部ブラウザで開くと、init の中で自動的に liff.login が実行されます。会員だけが見るページなら true、誰でも見られるページで、ログインは必要なときだけにしたいなら、初期値の false のままボタンで案内します。", ["PC", 6, 7]);
code(s, 0.6, 1.75, 7.0, 1.6, ["liff.init({", '  liffId: "1234567890-AbcdEfgh",', "  withLoginOnExternalBrowser: true,", "});"], "withLogin", 15);
hl(s, 0.75, 2.47, 5.8, 0.3, 1);
[["false（初期値）", "ページを先に見せて、ボタンで liff.login()", "誰でも見られるページ。\nログインは必要なときだけ", G, PALE],
 ["true", "外部ブラウザで開くと、すぐ LINE ログイン画面へ", "会員専用ページ・予約の確認など、\n必ずログインが必要なページ", OR, WARN]].forEach(([h, what, use, col, fill], i) => {
  const y = 3.65 + i * 1.45;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 12.1, h: 1.3, rectRadius: 0.1, fill: { color: fill }, line: { type: "none" }, objectName: "option " + h });
  T(s, h, { x: 0.85, y: y + 0.15, w: 3, h: 0.4, fontSize: 16, bold: true, color: col, fontFace: MONO });
  T(s, what, { x: 0.85, y: y + 0.62, w: 6.2, h: 0.5, fontSize: 14 });
  T(s, "向いている場面", { x: 7.4, y: y + 0.18, w: 4, h: 0.3, fontSize: 12, bold: true, color: col });
  T(s, use, { x: 7.4, y: y + 0.52, w: 5.1, h: 0.7, fontSize: 13.5 });
});
point(s, 8.1, 1.8, 4.6, 1, "init のオプションに 1 行", "外部ブラウザのときだけ効く。\nLIFF ブラウザでは関係ない");

// 14. redirectUri
s = base("B-7　戻り先（redirectUri）", "戻り先は、エンドポイント URL で始まる URL だけ",
  "liff.login には、ログイン後に戻るページを redirectUri で指定できます。省略するとエンドポイント URL に戻ります。注意点は、redirectUri はエンドポイント URL で始まっていなければいけないことです。そうでないとログインに失敗してエラー画面になります。クエリパラメータや # の部分は成否に関係ありません。", ["PC", 7, 7]);
code(s, 0.6, 1.75, 12.1, 0.75, ['liff.login({ redirectUri: "https://example.com/path1/path2/path3" });'], "redirect", 14);
T(s, [{ text: "エンドポイント URL が ", options: {} }, { text: "https://example.com/path1/path2?query1=value1", options: { fontFace: MONO, bold: true } }, { text: " のとき", options: {} }], { x: 0.6, y: 2.8, w: 12, h: 0.35, fontSize: 12.5, color: SUB });
const okList = ["…/path1/path2?query2=value2", "…/path1/path2#URL-fragment", "…/path1/path2/", "…/path1/path2/path3"];
const ngList = ["https://example.com/path1", "https://example.com/", "https://example.com/path2/path1"];
[["○ 成功（エンドポイント URL で始まる）", okList, G, PALE], ["× 失敗（エラー画面）", ngList, OR, WARN]].forEach(([h, list, col, fill], i) => {
  const x = 0.6 + i * 6.2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 3.3, w: 5.9, h: 2.9, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: "redirect " + (i ? "ng" : "ok") });
  T(s, h, { x: x + 0.3, y: 3.48, w: 5.3, h: 0.4, fontSize: 15, bold: true, color: col });
  list.forEach((u, k) => T(s, u, { x: x + 0.3, y: 4.0 + k * 0.5, w: 5.4, h: 0.42, fontSize: 13, fontFace: MONO, valign: "middle" }));
});
T(s, "…/ は https://example.com/ の省略。redirectUri を書かなければ、エンドポイント URL に戻ります。", { x: 0.6, y: 6.35, w: 12, h: 0.35, fontSize: 12, color: SUB });

// 15. 注意
s = base("気をつけること", "PC でのログインで、やってはいけないこと 3 つ",
  "最後に注意点です。1 つ目、外部ブラウザでも LINE ログインの認可 URL を自分で作って飛ばしてはいけません。必ず liff.login を使います。2 つ目、1 次リダイレクト先の URL には access_token、つまり秘密の鍵が付いています。アクセス解析などにその URL を送らないこと。v2.11.0 以降は init が終わると URL から消えるので、計測は then の中で。3 つ目、サーバーにユーザーを伝えるときは、getProfile や getDecodedIDToken の中身ではなく、getIDToken の ID トークンを送り、サーバー側で検証します。");
const dont = [["認可 URL を自分で作らない", "外部ブラウザでも\nLINE ログインの認可リクエストを\n直接送らない", "必ず liff.login() を使う"],
  ["access_token 付きの URL を送らない", "1 次リダイレクト先の URL には\n秘密の access_token が付く。\nアクセス解析などに送らない", "計測は init の then の中で"],
  ["ユーザー情報をそのまま送らない", "getProfile() や getDecodedIDToken()\nの中身をサーバーに送らない", "getIDToken() の ID トークンを\n送ってサーバーで検証"]];
dont.forEach(([h, b, ok], i) => {
  const x = 0.6 + i * 4.1;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: 3.85, h: 4.6, rectRadius: 0.12, fill: { color: WARN }, line: { type: "none" }, objectName: "dont " + (i + 1) });
  badge(s, x + 0.25, 1.98, i + 1);
  T(s, h, { x: x + 0.75, y: 1.92, w: 2.95, h: 0.75, fontSize: 15, bold: true, color: OR, valign: "middle" });
  T(s, b, { x: x + 0.3, y: 2.85, w: 3.3, h: 1.6, fontSize: 13, color: "3A3A3A" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: 4.6, w: 3.35, h: 1.5, rectRadius: 0.1, fill: { color: "FFFFFF" }, line: { color: G, width: 1.5 } });
  T(s, "こうする", { x: x + 0.45, y: 4.72, w: 3, h: 0.3, fontSize: 12, bold: true, color: G });
  T(s, ok, { x: x + 0.45, y: 5.08, w: 3.0, h: 0.9, fontSize: 13.5, bold: true });
});

// 16. ふりかえり
s = base("ふりかえり", "SDK の 4 つと、PC ログインの流れ",
  "ふりかえりです。SDK は CDN か npm で入れ、どちらも liff.init に LIFF ID を渡します。init はページを開くたびに、エンドポイント URL 以下で呼びます。PC ブラウザでは init のあとログインしていないことがあるので、isLoggedIn で確かめて liff.login。LINE のログイン画面と同意画面を通って戻ってきたら、もう一度 init するとログイン済みになります。");
const recap = [["SDK は CDN か npm で入れる", "p.4〜6"], ["liff.init() は毎ページ・エンドポイント URL 以下", "p.7"], ["PC はふつうの Web ページとして開く", "p.8"], ["init → login → もう一度 init", "p.9"], ["ログイン画面 3 種類と同意画面", "p.10〜11"], ["isLoggedIn() で分けて liff.login()", "p.12〜14"]];
recap.forEach(([t, p], i) => {
  const y = 1.8 + i * 0.72;
  badge(s, 0.6, y, i + 1, G);
  T(s, t, { x: 1.1, y, w: 5.6, h: 0.36, fontSize: 15, bold: true, valign: "middle" });
  T(s, p, { x: 6.6, y, w: 1.1, h: 0.36, fontSize: 12, color: SUB, align: "right", valign: "middle" });
});
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.2, y: 1.7, w: 4.55, h: 4.6, rectRadius: 0.15, fill: { color: WARN }, line: { type: "none" }, objectName: "key points" });
T(s, "大切なこと", { x: 8.45, y: 1.9, w: 4, h: 0.4, fontSize: 16, bold: true, color: OR });
[["ログイン画面は LINE が出す", "自分で作らない。liff.login() を呼ぶだけ"], ["LIFF ブラウザでは自動ログイン", "liff.login() は PC など外部ブラウザ用"], ["秘密は外に出さない", "access_token 付き URL、ユーザー情報を\nそのまま送らない"]].forEach(([h, b], i) => {
  T(s, h, { x: 8.45, y: 2.5 + i * 1.25, w: 4.1, h: 0.38, fontSize: 14.5, bold: true });
  T(s, b, { x: 8.45, y: 2.9 + i * 1.25, w: 4.1, h: 0.7, fontSize: 12, color: "3A3A3A" });
});
note(s, "参考：LINE Developers の文書「LIFFアプリを開発する」「LIFF APIリファレンス」「LIFFアプリを開く」「ウェブアプリにLINEログインを組み込む」（2026 年 12 月に確認）", 6.55);

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (APPLY_THEME) await require(APPLY_THEME).applyTheme(OUT, THEME);
  console.log("wrote", OUT, "slides:", page);
})();
