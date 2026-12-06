// 学生向けスライド（1スライド1メッセージ）を生成する。
// 依存: pptxgenjs, react-icons, react, react-dom, sharp
// 使い方: node build-slides.js  → ../vercel-cli-deploy.pptx
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const fa = require("react-icons/fa");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "vercel-cli-deploy.pptx");
const APPLY_THEME = process.env.APPLY_THEME; // pptx スキルの apply_theme.js（任意）

const THEME = {
  name: "Vercel CLI Deploy",
  headFontFace: "Meiryo",
  bodyFontFace: "Meiryo",
  colors: {
    dk1: "0F172A", lt1: "FFFFFF", dk2: "1E293B", lt2: "F1F5F9",
    accent1: "0D9488", accent2: "EA580C", accent3: "7C3AED",
    accent4: "16A34A", accent5: "D97706", accent6: "64748B",
    hlink: "0D9488", folHlink: "7C3AED",
  },
};
const HEX = THEME.colors;

async function icon(name, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color: "#" + color, size }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}
async function diagram(name) {
  // draw.io 図の PNG からタイトル部分（上 80px 相当）を切り落としてスライド用にする
  const buf = await sharp(path.join(ROOT, "diagrams", name + ".png"))
    .extract({ left: 0, top: 160, width: 2560, height: 1280 }).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
  pres.title = "Vercel CLI で Node.js アプリを公開しよう";
  pres.author = "ItCol";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---- レイアウト ----
  pres.defineSlideMaster({
    title: "Title Dark",
    background: { color: C.text1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 2.0, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left" }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.25, w: 11.7, h: 1.2, fontSize: 20, color: "CBD5E1", valign: "top", align: "left" }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "Message",
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 1.0, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left" }, text: "" } },
    ],
    slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 11, color: "64748B", align: "right" },
  });

  const sections = { intro: "はじめに", how: "しくみと手順", real: "実機でやってみた", cli: "CLIのメリット", ai: "AI × CLI", end: "まとめ" };
  const shadow = () => ({ type: "outer", color: "94A3B8", opacity: 0.25, blur: 8, offset: 2, angle: 90 });
  const msg = (sec, title, notes) => {
    const s = pres.addSlide({ masterName: "Message", sectionTitle: sec });
    s.addText(title, { placeholder: "title" });
    if (notes) s.addNotes(notes);
    return s;
  };
  const card = (s, x, y, w, h, fill, name, line) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: line ? { color: line, width: 1.5 } : { type: "none" }, shadow: shadow(), objectName: name });
  const iconCircle = async (s, x, y, d, iconName, bg, name) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { type: "none" }, objectName: name + " circle" });
    s.addImage({ data: await icon(iconName, "FFFFFF"), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5, altText: name, objectName: name + " icon" });
  };
  const CAP = path.join(ROOT, "captures");
  const fit = async (sl, file, x, y, maxW, maxH, alt, align = "center") => {
    const m = await sharp(path.join(CAP, file)).metadata();
    let w = maxW, h = (maxW * m.height) / m.width;
    if (h > maxH) { h = maxH; w = (maxH * m.width) / m.height; }
    const ox = align === "left" ? 0 : (maxW - w) / 2;
    sl.addImage({ path: path.join(CAP, file), x: x + ox, y, w, h, altText: alt, objectName: "capture " + file });
    return { x: x + ox, y, w, h };
  };
  const diagramSlide = async (sec, title, file, alt, notes) => {
    const s = msg(sec, title, notes);
    s.addImage({ data: await diagram(file), x: 1.37, y: 1.5, w: 10.6, h: 5.3, altText: alt, objectName: "draw.io diagram " + file });
    return s;
  };

  // 1. タイトル
  pres.addSection({ title: sections.intro });
  let s = pres.addSlide({ masterName: "Title Dark", sectionTitle: sections.intro });
  s.addText("コマンド1行で、\n自分のWebアプリを世界に公開しよう", { placeholder: "title" });
  s.addText("Vercel CLI × Node.js × AI ― 無料ドメインでデプロイするしくみ", { placeholder: "body" });
  s.addImage({ data: await icon("FaRocket", HEX.accent2), x: 11.0, y: 0.8, w: 1.3, h: 1.3, altText: "ロケット", objectName: "rocket icon" });
  s.addNotes("今日は、自分で作った Node.js のWebアプリを、無料のURLで世界中から見られるようにします。ポイントはCLI（コマンド）とAIの組み合わせです。");

  // 2. ゴール
  s = msg(sections.intro, "今日のゴール：自分のアプリを無料のURLで公開する",
    "最終的に、https://自分で決めた名前.vercel.app というURLでアプリが動く状態を目指します。お金はかかりません。");
  card(s, 0.9, 1.75, 11.5, 2.6, C.text1, "browser card");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 1.3, y: 2.1, w: 10.7, h: 0.6, rectRadius: 0.3, fill: { color: C.background1 }, line: { type: "none" }, objectName: "address bar" });
  s.addImage({ data: await icon("FaLock", HEX.accent4), x: 1.5, y: 2.22, w: 0.36, h: 0.36, altText: "鍵（HTTPS）", objectName: "lock icon" });
  s.addText("https://myapp-taro.vercel.app", { x: 2.0, y: 2.1, w: 9.8, h: 0.6, fontSize: 22, fontFace: "Courier New", bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "url" });
  s.addText("Hello Vercel! 🚀", { x: 1.3, y: 2.95, w: 10.7, h: 1.0, fontSize: 32, bold: true, color: C.background1, align: "center", valign: "middle", isTextBox: true, objectName: "page text" });
  const stats = [["0円", "費用（Hobbyプラン）", C.accent2], ["5つ", "覚えるコマンド", C.accent1], ["約30分", "はじめての公開まで", C.accent3]];
  stats.forEach(([big, small, col], i) => {
    const x = 0.9 + i * 3.9;
    card(s, x, 4.75, 3.6, 1.85, C.background2, "stat " + small);
    s.addText(big, { x, y: 4.85, w: 3.6, h: 1.05, fontSize: 44, bold: true, color: col, align: "center", valign: "middle", isTextBox: true, objectName: "stat value " + small });
    s.addText(small, { x, y: 5.9, w: 3.6, h: 0.5, fontSize: 16, color: C.text2, align: "center", valign: "middle", isTextBox: true, objectName: "stat label " + small });
  });

  // 3. Vercel とは
  pres.addSection({ title: sections.how });
  s = msg(sections.how, "Vercel は「サーバーの面倒」を全部引き受けてくれる",
    "本来Webアプリを公開するには、サーバーを借りてOSを設定し、ドメインやSSL証明書を用意する必要がありました。Vercelはこれをすべて自動で行います。私たちはコードを渡すだけです。");
  s.addText("従来：ぜんぶ自分でやる", { x: 0.9, y: 1.6, w: 5.6, h: 0.5, fontSize: 20, bold: true, color: "64748B", margin: 0, isTextBox: true, objectName: "left heading" });
  ["サーバーを借りる・OSを設定する", "ドメインを買う・DNSを設定する", "SSL証明書（HTTPS）を設定する", "ファイルを転送して起動する"].forEach((t, i) => {
    card(s, 0.9, 2.25 + i * 1.08, 5.6, 0.88, C.background2, "old step " + (i + 1));
    s.addText([{ text: "×  ", options: { color: "DC2626", bold: true } }, { text: t, options: { color: C.text2 } }], { x: 1.15, y: 2.25 + i * 1.08, w: 5.2, h: 0.88, fontSize: 17, valign: "middle", margin: 0, isTextBox: true, objectName: "old step text " + (i + 1) });
  });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.75, y: 3.85, w: 0.8, h: 0.7, fill: { color: C.accent2 }, line: { type: "none" }, objectName: "arrow" });
  s.addText("Vercel：コードを渡すだけ", { x: 7.8, y: 1.6, w: 4.6, h: 0.5, fontSize: 20, bold: true, color: C.accent2, margin: 0, isTextBox: true, objectName: "right heading" });
  card(s, 7.8, 2.25, 4.6, 4.12, "FFEDD5", "vercel card", HEX.accent2);
  s.addText("$ vercel --prod", { x: 8.1, y: 2.55, w: 4.0, h: 0.7, fontSize: 24, bold: true, fontFace: "Courier New", color: C.text1, margin: 0, isTextBox: true, objectName: "vercel command" });
  s.addText("ビルド・サーバー・ドメイン・HTTPS を、すべて自動で用意してくれる", { x: 8.1, y: 3.45, w: 4.0, h: 1.2, fontSize: 17, color: C.text2, margin: 0, valign: "top", isTextBox: true, objectName: "vercel desc" });
  s.addImage({ data: await icon("FaCheckCircle", HEX.accent4), x: 9.6, y: 4.85, w: 1.0, h: 1.0, altText: "完了", objectName: "check icon" });

  // 4. 構成図
  await diagramSlide(sections.how, "構成は「PC → Vercel → 利用者」の3つだけ", "01-architecture",
    "構成図：Ubuntu PC の Vercel CLI からコードをアップロードし、Vercel がビルド・Function実行・CDN配信・無料ドメイン発行を行い、利用者のブラウザがhttpsでアクセスする",
    "左があなたのPC。CLIでコードを送るとVercelが①ビルド②サーバー処理（Function）③世界中に配信（CDN）④無料ドメインとHTTPSの発行、までを自動で行います。利用者はそのURLにアクセスするだけです。元の図は diagrams/01-architecture.drawio にあり draw.io で編集できます。");

  // 5. 無料ドメイン
  s = msg(sections.how, "プロジェクト名が、そのまま無料のURLになる",
    "最初の vercel コマンドで聞かれるプロジェクト名が、そのままサブドメインになります。HTTPSも自動。Hobbyプランは個人・非商用なら無料です。");
  s.addText([
    { text: "https://", options: { color: "94A3B8" } },
    { text: "myapp-taro", options: { color: C.accent1, bold: true } },
    { text: ".vercel.app", options: { color: C.accent2, bold: true } },
  ], { x: 0.9, y: 2.1, w: 11.5, h: 1.3, fontSize: 38, fontFace: "Courier New", align: "center", valign: "middle", isTextBox: true, objectName: "url breakdown" });
  card(s, 3.1, 3.75, 3.3, 1.1, "CCFBF1", "label project");
  s.addText([{ text: "プロジェクト名", options: { bold: true, breakLine: true } }, { text: "自分で決める（英小文字・数字・-）", options: { fontSize: 13 } }], { x: 3.1, y: 3.75, w: 3.3, h: 1.1, fontSize: 17, color: C.text1, align: "center", valign: "middle", isTextBox: true, objectName: "label project text" });
  card(s, 7.0, 3.75, 3.3, 1.1, "FFEDD5", "label domain");
  s.addText([{ text: "Vercel のドメイン", options: { bold: true, breakLine: true } }, { text: "無料で使える", options: { fontSize: 13 } }], { x: 7.0, y: 3.75, w: 3.3, h: 1.1, fontSize: 17, color: C.text1, align: "center", valign: "middle", isTextBox: true, objectName: "label domain text" });
  s.addText("※ 名前がほかの人に使われていると、myapp-tawny-iota.vercel.app のような別名が自動で付きます（実機で確認）", { x: 0.9, y: 4.95, w: 11.5, h: 0.4, fontSize: 13, color: "64748B", align: "center", isTextBox: true, objectName: "name note" });
  const chips = [["FaLock", "HTTPS が自動", C.accent4, HEX.accent4], ["FaGlobe", "世界中に高速配信", C.accent1, HEX.accent1], ["FaYenSign", "Hobby プランは無料", C.accent2, HEX.accent2]];
  for (let i = 0; i < chips.length; i++) {
    const [ic, label, , hex] = chips[i];
    const x = 1.4 + i * 3.7;
    await iconCircle(s, x, 5.5, 0.9, ic, hex, label);
    s.addText(label, { x: x + 1.05, y: 5.5, w: 2.5, h: 0.9, fontSize: 17, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "chip " + label });
  }

  // 6. 流れ
  await diagramSlide(sections.how, "公開までは6ステップ、打つコマンドは5つ", "03-deploy-flow",
    "デプロイの流れ：1 Node.js準備、2 Vercel CLIを入れる、3 ログイン、4 アプリを作る、5 プレビュー公開、6 本番公開でURL発行",
    "1〜3は最初の1回だけの準備です。4でアプリを作り、5でプレビュー、6で本番公開です。具体的なコマンドは配布したHTML手順書のコピーボタンからそのまま貼り付けられます。");

  // 7. プレビューと本番
  s = msg(sections.how, "まず「プレビュー」で確かめてから「本番」に出す",
    "vercel だけを打つと確認用のプレビューURLが毎回新しく作られます。問題なければ vercel --prod で本番URLを更新します。本番を壊さずに試せるのが安心ポイントです。");
  card(s, 0.9, 1.8, 5.3, 3.9, C.background2, "preview card");
  s.addText("$ vercel", { x: 1.2, y: 2.05, w: 4.7, h: 0.8, fontSize: 30, bold: true, fontFace: "Courier New", color: C.text1, margin: 0, isTextBox: true, objectName: "preview cmd" });
  s.addText("プレビュー（確認用）", { x: 1.2, y: 2.9, w: 4.7, h: 0.5, fontSize: 20, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: "preview label" });
  s.addText([
    { text: "毎回ちがう URL が発行される", options: { bullet: true, breakLine: true } },
    { text: "友だちや先生に見せて確認", options: { bullet: true, breakLine: true } },
    { text: "本番には影響しない", options: { bullet: true } },
  ], { x: 1.2, y: 3.55, w: 4.7, h: 2.2, fontSize: 17, color: C.text2, paraSpaceAfter: 8, valign: "top", isTextBox: true, objectName: "preview bullets" });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.35, y: 3.4, w: 0.75, h: 0.7, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "arrow" });
  s.addText("OKなら", { x: 6.1, y: 4.15, w: 1.25, h: 0.4, fontSize: 13, color: "64748B", align: "center", isTextBox: true, objectName: "ok label" });
  card(s, 7.25, 1.8, 5.2, 3.9, "FFEDD5", "prod card", HEX.accent2);
  s.addText("$ vercel --prod", { x: 7.55, y: 2.05, w: 4.7, h: 0.8, fontSize: 30, bold: true, fontFace: "Courier New", color: C.text1, margin: 0, isTextBox: true, objectName: "prod cmd" });
  s.addText("本番（みんなが見る）", { x: 7.55, y: 2.9, w: 4.7, h: 0.5, fontSize: 20, bold: true, color: C.accent2, margin: 0, isTextBox: true, objectName: "prod label" });
  s.addText([
    { text: "○○.vercel.app が更新される", options: { bullet: true, breakLine: true } },
    { text: "失敗しても vercel rollback で戻せる", options: { bullet: true } },
  ], { x: 7.55, y: 3.55, w: 4.7, h: 2.2, fontSize: 17, color: C.text2, paraSpaceAfter: 8, valign: "top", isTextBox: true, objectName: "prod bullets" });

  s.addText("迷ったら、まずプレビュー。本番は確認してから。", { x: 0.9, y: 6.0, w: 11.5, h: 0.6, fontSize: 18, bold: true, color: C.text1, align: "center", valign: "middle", isTextBox: true, objectName: "takeaway" });

  // ---- 実機でやってみた ----
  pres.addSection({ title: sections.real });
  // R1. 準備
  s = msg(sections.real, "実機で確認：Ubuntu に3つのコマンドで準備できた",
    "ここからは実際にこのマシン（Ubuntu 24.04）で手順書どおりに実行した画面です。nvm で Node.js を入れ、npm で Vercel CLI を入れるだけで準備は終わりです。");
  const r1 = await fit(s, "term-03-node.png", 0.6, 1.55, 7.9, 2.75, "nvm install --lts で Node.js v26.14.0 が入った画面", "left");
  await fit(s, "term-04-cli.png", 0.6, r1.y + r1.h + 0.3, r1.w, 2.75, "npm install -g vercel で Vercel CLI 68.6.0 が入った画面", "left");
  const envs = [["FaLaptopCode", "Ubuntu 24.04.5 LTS", HEX.accent2], ["FaCode", "Node.js v26.14.0（nvm）", HEX.accent1], ["FaTerminal", "Vercel CLI 68.6.0", HEX.dk1]];
  for (let i = 0; i < envs.length; i++) {
    const [ic, label, hex] = envs[i];
    const y = 1.9 + i * 1.55;
    card(s, 8.9, y, 3.8, 1.2, C.background2, "env " + label);
    await iconCircle(s, 9.1, y + 0.2, 0.8, ic, hex, label);
    s.addText(label, { x: 10.05, y, w: 2.55, h: 1.2, fontSize: 15, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "env text " + label });
  }

  // R2. アカウント作成
  s = msg(sections.real, "アカウント作成とログインは、ブラウザで1回だけ",
    "vercel login を実行すると URL が表示されます。ブラウザで開いて Sign Up からメールアドレスで登録し、確認コードを承認すると、ターミナルに Logged in と表示されます。2回目以降は不要です。");
  await fit(s, "browser-device.png", 0.6, 1.55, 6.0, 5.2, "ブラウザで開いたデバイス承認ページ（Continue with Vercel）");
  await fit(s, "term-05-login.png", 6.9, 1.55, 5.85, 2.3, "vercel login で URL が表示され、Logged in as akimoto-2735 となった画面");
  s.addText([
    { text: "vercel login で表示された URL を開く", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "Sign Up → メールアドレスで登録（Hobby）", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "確認コードを見て承認 → Logged in", options: { bullet: { type: "number" } } },
  ], { x: 6.9, y: 4.15, w: 5.85, h: 2.0, fontSize: 16, color: C.text1, paraSpaceAfter: 8, valign: "top", isTextBox: true, objectName: "login steps" });

  // R3. 最初の vercel
  s = msg(sections.real, "最初の vercel は、質問に答えるだけで公開まで進む",
    "CLI 68 では最初に Which project? と聞かれるので Create a new project を選びます。名前は Enter でフォルダ名、Customize settings は no。Express が自動で検出され、9秒で公開されました。myapp はすでに他の人が使っている名前なので、myapp-tawny-iota という別名URLが自動で付きました。");
  await fit(s, "term-07-first-deploy.png", 0.6, 1.5, 12.1, 4.55, "初回 vercel の実行画面：Create a new project を選び、Express を検出して myapp-tawny-iota.vercel.app に公開");
  card(s, 0.9, 6.2, 11.5, 0.65, "FFEDD5", "random url note", HEX.accent2);
  s.addText("名前が使用済みなら、ランダムな別名URL（例：myapp-tawny-iota.vercel.app）が自動で付く", { x: 0.9, y: 6.2, w: 11.5, h: 0.65, fontSize: 16, bold: true, color: C.text1, align: "center", valign: "middle", isTextBox: true, objectName: "random url text" });

  // R4. 本番公開
  s = msg(sections.real, "vercel --prod の数秒後、世界中から見られるようになった",
    "vercel --prod で本番を更新し、発行された URL をブラウザで開くと、ローカルと同じページが表示されました。/api/hello も JSON を返しています。");
  await fit(s, "term-08-prod.png", 0.6, 1.5, 7.2, 2.35, "vercel --prod の実行画面と curl での確認", "left");
  await fit(s, "browser-app.png", 0.6, 4.05, 7.2, 2.85, "公開された https://myapp-tawny-iota.vercel.app をブラウザで開いた画面", "left");
  card(s, 8.2, 1.5, 4.5, 5.4, C.text1, "result card");
  s.addText("公開URL", { x: 8.5, y: 1.75, w: 3.9, h: 0.5, fontSize: 16, color: "94A3B8", margin: 0, isTextBox: true, objectName: "result label" });
  s.addText("myapp-tawny-iota\n.vercel.app", { x: 8.5, y: 2.25, w: 3.9, h: 1.2, fontSize: 22, bold: true, fontFace: "Courier New", color: "5EEAD4", margin: 0, valign: "top", isTextBox: true, objectName: "result url" });
  s.addText([
    { text: "費用 0円（Hobby）", options: { bullet: true, breakLine: true } },
    { text: "HTTPS 自動", options: { bullet: true, breakLine: true } },
    { text: "ビルド〜公開 約10秒", options: { bullet: true, breakLine: true } },
    { text: "サーバー設定 0行", options: { bullet: true } },
  ], { x: 8.5, y: 3.75, w: 3.9, h: 2.8, fontSize: 17, color: C.background1, paraSpaceAfter: 10, valign: "top", isTextBox: true, objectName: "result bullets" });

  // 8. GUI vs CLI
  pres.addSection({ title: sections.cli });
  await diagramSlide(sections.cli, "CLI なら、同じ操作を何度でも正確に再現できる", "02-cli-merit",
    "GUIとCLIの比較：GUIは管理画面を開く・クリック・設定入力・アップロードと手順が多い。CLIは vercel --prod の1行で公開完了し、記録・共有・自動化ができる",
    "GUIは直感的ですが、手順が多く毎回同じ操作をくり返す必要があります。CLIは1行のコマンドなので、メモに残せばだれでも同じ結果になります。これが「再現性」です。");

  // 9. 4つのメリット
  s = msg(sections.cli, "CLI の強みは「速さ・再現性・自動化・AI 連携」",
    "CLIでデプロイするメリットを4つにまとめました。特に4つ目、AIと相性がいいことがこれからの開発では大きな意味を持ちます。");
  const merits = [
    ["FaBolt", "速い", "画面を探さず、コマンド1行で公開まで完了", HEX.accent2],
    ["FaRedo", "正確に再現できる", "手順を文字で残せるので、だれがやっても同じ結果", HEX.accent1],
    ["FaCogs", "自動化できる", "スクリプトや CI に組み込んで、くり返し作業をなくせる", HEX.accent6],
    ["FaRobot", "AI が操作できる", "文字の命令なので、AI がそのまま実行・確認できる", HEX.accent3],
  ];
  for (let i = 0; i < merits.length; i++) {
    const [ic, head, body, hex] = merits[i];
    const x = 0.9 + (i % 2) * 5.9, y = 1.75 + Math.floor(i / 2) * 2.5;
    card(s, x, y, 5.6, 2.2, C.background2, "merit " + head);
    await iconCircle(s, x + 0.35, y + 0.6, 1.0, ic, hex, head);
    s.addText(head, { x: x + 1.6, y: y + 0.35, w: 3.8, h: 0.6, fontSize: 22, bold: true, color: C.text1, margin: 0, valign: "middle", isTextBox: true, objectName: "merit head " + head });
    s.addText(body, { x: x + 1.6, y: y + 1.0, w: 3.8, h: 0.9, fontSize: 15, color: C.text2, margin: 0, valign: "top", isTextBox: true, objectName: "merit body " + head });
  }

  // 10. AI × CLI 図
  pres.addSection({ title: sections.ai });
  await diagramSlide(sections.ai, "AI は CLI を通して、あなたの代わりに手を動かせる", "04-ai-cli",
    "AIがCLIを通して操作するしくみ：学生が日本語で依頼し、AIがターミナルでコマンドを実行、Vercelから結果とURLが返り、AIが学生に報告する。エラー時はAIが修正して再実行し、重要な操作の前は人が承認する",
    "①あなたは日本語で目的を伝えるだけ。②AIがコマンドを組み立ててターミナルで実行し、③VercelのAPIが動きます。④⑤結果をAIが読み取り、⑥あなたに報告します。エラーが出てもAIがログを読んで直して再実行できます。ただし本番公開や削除の前は、人が確認・承認します。");

  // 11. 会話の例
  s = msg(sections.ai, "人は「目的」を伝え、AI がそれを「コマンド」に変える",
    "左があなたの依頼、右がAIが実際にターミナルで行う操作です。CLIは文字でやり取りするので、AIは出力を読んで次の行動を決められます。GUIのボタン操作ではこれが難しいのです。");
  card(s, 0.9, 1.8, 4.9, 3.2, "EDE9FE", "request bubble", HEX.accent3);
  s.addText("あなた", { x: 1.2, y: 1.95, w: 4.3, h: 0.45, fontSize: 15, bold: true, color: C.accent3, margin: 0, isTextBox: true, objectName: "request who" });
  s.addText("「~/myapp を Vercel にプレビュー公開して、動くか確認して。本番は私が確認してから」", { x: 1.2, y: 2.45, w: 4.3, h: 2.35, fontSize: 18, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: "request text" });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 5.95, y: 3.05, w: 0.75, h: 0.7, fill: { color: C.accent3 }, line: { type: "none" }, objectName: "arrow" });
  card(s, 6.85, 1.8, 5.6, 4.7, C.text1, "terminal card");
  s.addText([
    { text: "$ cd ~/myapp", options: { color: "E2E8F0", breakLine: true } },
    { text: "$ vercel --yes", options: { color: "E2E8F0", breakLine: true } },
    { text: "  Preview: https://myapp-…vercel.app", options: { color: "5EEAD4", breakLine: true } },
    { text: "$ curl -s https://myapp-…/api/hello", options: { color: "E2E8F0", breakLine: true } },
    { text: '  {"message":"Hello from Vercel"}', options: { color: "5EEAD4", breakLine: true } },
    { text: " ", options: { breakLine: true } },
    { text: "# AI：動作OK。本番にしますか？", options: { color: "FDBA74" } },
  ], { x: 7.1, y: 2.0, w: 5.2, h: 4.3, fontSize: 14, fontFace: "Courier New", valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: "terminal text" });
  s.addText("AI はコマンドの出力を読み、次にやることを判断する", { x: 0.9, y: 5.3, w: 4.9, h: 1.1, fontSize: 16, italic: true, color: C.text2, margin: 0, valign: "top", isTextBox: true, objectName: "caption" });

  // AI-2. Vercel プラグイン
  s = msg(sections.ai, "Vercel プラグインで、AI が Vercel に詳しくなる",
    "Vercel 公式の手順（vercel.com/get-started.md）に従い、AI エージェント（Claude Code）に Vercel プラグインを入れました。デプロイ・環境変数・ログ調査などの知識とコマンドが AI に追加されます。MCP（Vercel のプロジェクト情報を読む機能）を使うには、ブラウザでの認証が別途必要です。");
  await fit(s, "term-09-plugin.png", 0.6, 1.55, 7.4, 4.9, "npx plugins add vercel/vercel-plugin で Claude Code にプラグインを入れた画面", "left");
  const feats = [["41", "スキル（知識）"], ["5", "コマンド"], ["3", "専門エージェント"]];
  feats.forEach(([n, label], i) => {
    const y = 1.6 + i * 1.6;
    card(s, 8.4, y, 4.3, 1.35, "EDE9FE", "plugin feat " + label);
    s.addText(n, { x: 8.55, y, w: 1.5, h: 1.35, fontSize: 40, bold: true, color: C.accent3, align: "center", valign: "middle", isTextBox: true, objectName: "plugin num " + label });
    s.addText(label, { x: 10.1, y, w: 2.5, h: 1.35, fontSize: 18, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "plugin label " + label });
  });
  s.addText("＋ MCP（要ブラウザ認証）", { x: 8.4, y: 6.4, w: 4.3, h: 0.45, fontSize: 15, color: C.text2, align: "center", isTextBox: true, objectName: "plugin mcp" });

  // 12. 安全ルール
  s = msg(sections.ai, "AI に任せても、最後に決めるのは人間",
    "便利な一方で、AIは間違えることもあります。トークンは絶対に共有しない、本番公開や削除は人が承認する、出力を自分でも読む、の3つを守りましょう。");
  const rules = [
    ["FaKey", "トークンは秘密", "パスワードと同じ。チャットや GitHub に貼らない。期限を付け、不要になったら削除", "DC2626"],
    ["FaUserCheck", "本番・削除は人が承認", "vercel --prod や削除コマンドは、内容を見てから実行を許可する", HEX.accent4],
    ["FaEye", "出力を自分でも読む", "AI の報告だけでなく、URL を開いて動作を自分の目で確かめる", HEX.accent1],
  ];
  for (let i = 0; i < rules.length; i++) {
    const [ic, head, body, hex] = rules[i];
    const x = 0.9 + i * 3.95;
    card(s, x, 1.8, 3.65, 4.6, C.background2, "rule " + head);
    await iconCircle(s, x + 1.22, 2.15, 1.2, ic, hex, head);
    s.addText(head, { x: x + 0.25, y: 3.6, w: 3.15, h: 0.7, fontSize: 20, bold: true, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "rule head " + head });
    s.addText(body, { x: x + 0.3, y: 4.4, w: 3.05, h: 1.8, fontSize: 15, color: C.text2, valign: "top", margin: 0, isTextBox: true, objectName: "rule body " + head });
  }

  // 13. まとめ
  pres.addSection({ title: sections.end });
  s = pres.addSlide({ masterName: "Title Dark", sectionTitle: sections.end });
  s.addText("書く → vercel → 公開。\nあとはくり返すだけ", { placeholder: "title" });
  s.addText("手順書：https://vercel-cli-deploy-guide.vercel.app\n次の一歩：① 手順書を見ながら実際に公開　② API を1つ追加して再デプロイ　③ AI に依頼してデプロイ", { placeholder: "body" });
  s.addImage({ data: await icon("FaTerminal", HEX.accent1), x: 11.0, y: 0.8, w: 1.3, h: 1.3, altText: "ターミナル", objectName: "terminal icon" });
  s.addNotes("今日のまとめです。一度準備すれば、コードを書いて vercel、確認して vercel --prod、のくり返しだけです。CLIだからこそAIにも任せられます。手順書HTMLのコピーボタンを使って、実際に公開してみましょう。");

  await pres.writeFile({ fileName: OUT });
  if (APPLY_THEME) {
    const { applyTheme } = require(APPLY_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT);
})();
