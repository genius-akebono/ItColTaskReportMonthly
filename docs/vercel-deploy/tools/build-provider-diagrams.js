// LINE プロバイダー解説ページ用の図（draw.io + SVG）を生成する。
// 描画ロジックは build-diagrams.js を共用。
// 使い方: node build-provider-diagrams.js → ../line-provider/diagrams/*.drawio, *.svg
//         node render-png.js ../line-provider/diagrams → *.png
const fs = require("fs");
const path = require("path");
const { toDrawio, toSvg } = require("./build-diagrams.js");

const OUT = path.join(__dirname, "..", "line-provider", "diagrams");
const C = {
  ink: "#1A1A1A", sub: "#555555", white: "#FFFFFF", slate: "#F3F3F3", slateLine: "#B5B5B5",
  green: "#1E874B", greenLight: "#E9F5EE", line: "#06C755",
  orange: "#C8471B", orangeLight: "#FCEEE8", red: "#C62828", redLight: "#FDECEC",
};
const mono = (t) => `<span style="font-family:Courier New">${t}</span>`;
const title = (text) => ({ id: "title", kind: "text", x: 40, y: 18, w: 1200, h: 56, label: text, fontSize: 30, bold: true, fontColor: C.ink, align: "left" });

const diagrams = {
  "01-relationship": {
    name: "関係図",
    nodes: [
      title("プロバイダー・チャネル・LINE公式アカウントの関係"),
      { id: "dev", kind: "group", x: 40, y: 96, w: 780, h: 590, label: "LINE Developers コンソール", fill: C.slate, stroke: C.slateLine },
      { id: "prov", kind: "group", x: 70, y: 150, w: 720, h: 510, label: "プロバイダー（運営主体 ＝ 自社名：株式会社サンプル）", fill: C.greenLight, stroke: C.green, fontColor: C.green },
      { id: "ch1", x: 110, y: 240, w: 300, h: 120, label: "<b>Messaging API チャネル</b>\n公式アカウントを\nプログラムから動かす", fill: C.white, stroke: C.green },
      { id: "ch2", x: 110, y: 390, w: 300, h: 110, label: "<b>LINE ログイン チャネル</b>\n（LIFF アプリもここ）", fill: C.white, stroke: C.green },
      { id: "ch3", x: 110, y: 530, w: 300, h: 100, label: "<b>LINE ミニアプリ チャネル</b>", fill: C.white, stroke: C.green },
      { id: "same", kind: "text", x: 440, y: 400, w: 330, h: 220, label: "同じプロバイダーの中なら\n<b>ユーザー ID が共通</b>\n↓\n公式アカウントの友だちと\nログインした人を\n同じ人としてつなげられる", fontSize: 18, fontColor: C.green },
      { id: "oam", kind: "group", x: 860, y: 96, w: 380, h: 590, label: "LINE Official Account Manager", fill: C.white, stroke: C.orange, fontColor: C.orange },
      { id: "oa", x: 900, y: 220, w: 300, h: 160, label: "<b>LINE 公式アカウント</b>\n（店舗・サービス）\n友だち・トーク・配信", fill: C.orangeLight, stroke: C.orange, fontSize: 20 },
      { id: "rule", kind: "text", x: 880, y: 420, w: 340, h: 240, label: "1 つの公式アカウントは\n<b>1 つのプロバイダー</b>\n（その中の 1 つのチャネル）\nにだけ結びつく\n\n<span style=\"color:#C62828\"><b>後から変更・連携解除はできない</b></span>", fontSize: 18, fontColor: C.ink },
    ],
    edges: [
      { from: "oa", to: "ch1", label: "Messaging API を有効化\n→ 自動で作成・1 対 1", color: C.orange, width: 4, exit: [0, 0.5], entry: [1, 0.5] },
    ],
  },

  "02-own-vs-other": {
    name: "自社と他社",
    nodes: [
      title("自社プロバイダー（○）と、他社プロバイダー（×）"),
      { id: "own", kind: "group", x: 40, y: 96, w: 580, h: 460, label: "○ 自社プロバイダー（株式会社サンプル）", fill: C.greenLight, stroke: C.green, fontColor: C.green },
      { id: "o1", x: 80, y: 170, w: 250, h: 100, label: "<b>自社の公式アカウント</b>\n（Messaging API）", fill: C.white, stroke: C.green },
      { id: "o2", x: 80, y: 300, w: 250, h: 100, label: "<b>自社の LINE ログイン</b>\n／ミニアプリ", fill: C.white, stroke: C.green },
      { id: "vendor", kind: "actor", x: 470, y: 180, w: 50, h: 90, label: "制作会社・外部ツール", stroke: C.ink },
      { id: "okText", kind: "text", x: 70, y: 430, w: 530, h: 110, label: "✓ 所有・管理は自社　✓ 同意画面に自社名\n✓ 契約が終わったら権限を外すだけ", fontColor: C.green, fontSize: 18, bold: true, align: "left" },
      { id: "other", kind: "group", x: 660, y: 96, w: 580, h: 460, label: "× 他社プロバイダー（制作会社の名義）", fill: C.redLight, stroke: C.red, fontColor: C.red },
      { id: "a", x: 700, y: 170, w: 260, h: 80, label: "<b>A 社（自社）の公式アカウント</b>", fill: C.orangeLight, stroke: C.orange },
      { id: "b", x: 700, y: 270, w: 260, h: 80, label: "B 社の公式アカウント", fill: C.white, stroke: C.slateLine },
      { id: "c", x: 700, y: 370, w: 260, h: 80, label: "C 社の公式アカウント", fill: C.white, stroke: C.slateLine },
      { id: "mix", kind: "text", x: 980, y: 200, w: 240, h: 220, label: "関係のない会社の\nチャネルが\n同じ場所に同居\n\n持ち主は\n<b>制作会社</b>", fontColor: C.red, fontSize: 18 },
      { id: "ngText", kind: "text", x: 40, y: 580, w: 1200, h: 110, label: "✗ 後から自社のプロバイダーへ移せない　✗ 管理の権限を他社がにぎる\n✗ 同意画面に他社の名前が出る　✗ ユーザー ID が自社のサービスとつながらない", fontColor: C.red, fontSize: 20, bold: true },
    ],
    edges: [
      { from: "vendor", to: "o1", label: "権限付与で作業\n（Admin / Member）", color: C.ink, dashed: true },
    ],
  },

  "03-user-id": {
    name: "ユーザーID",
    nodes: [
      title("同じ人でも、ユーザー ID はプロバイダーごとに違う"),
      { id: "user", kind: "actor", x: 100, y: 300, w: 60, h: 110, label: "LINE ユーザー（山田さん）", stroke: C.ink },
      { id: "own", kind: "group", x: 330, y: 100, w: 560, h: 290, label: "自社プロバイダー", fill: C.greenLight, stroke: C.green, fontColor: C.green },
      { id: "oa", x: 360, y: 170, w: 240, h: 110, label: "<b>公式アカウント</b>\n" + mono("U1a2b3c…"), fill: C.white, stroke: C.green },
      { id: "login", x: 620, y: 170, w: 240, h: 110, label: "<b>LINE ログイン / LIFF</b>\n" + mono("U1a2b3c…"), fill: C.white, stroke: C.green },
      { id: "same", kind: "text", x: 360, y: 300, w: 500, h: 70, label: "同じ ID → 同じ人だと分かる ✓", fontColor: C.green, fontSize: 20, bold: true },
      { id: "other", kind: "group", x: 330, y: 420, w: 560, h: 260, label: "他社プロバイダー", fill: C.redLight, stroke: C.red, fontColor: C.red },
      { id: "oa2", x: 360, y: 500, w: 240, h: 110, label: "<b>公式アカウント</b>（他社側）\n" + mono("U9z8y7x…"), fill: C.white, stroke: C.red },
      { id: "diff", kind: "text", x: 620, y: 480, w: 250, h: 170, label: "ID が別物\n→ 自社のデータと\nつなげられない ✗", fontColor: C.red, fontSize: 20, bold: true },
      { id: "why", kind: "text", x: 920, y: 180, w: 330, h: 340, label: "ユーザー ID は\n<b>プロバイダーごと</b>に\n割り当てられる\n\n異なるプロバイダーの\nチャネル間では、\n同じ人だと確かめられない", fontSize: 20, fontColor: C.ink },
    ],
    edges: [
      { from: "user", to: "oa", color: C.green, width: 3 },
      { from: "user", to: "login", color: C.green, width: 3, points: [[230, 86], [740, 86]] },
      { from: "user", to: "oa2", color: C.red, width: 3 },
    ],
  },

  "04-right-steps": {
    name: "正しい進め方",
    nodes: [
      title("外部に任せるときの正しい進め方（自社が主導する）"),
      ...[
        ["s1", 40, "<b>1. 自社でプロバイダーを作る</b>\n自社の LINE ビジネス ID で\nログインし、会社名で作る"],
        ["s2", 350, "<b>2. 自社のプロバイダーで\nMessaging API を有効化</b>\nOA Manager で\n自社のプロバイダーを選ぶ"],
        ["s3", 660, "<b>3. 外部の担当者を招待</b>\nプロバイダー／チャネルに\nAdmin・Member 権限を付与"],
        ["s4", 970, "<b>4. 納品後に権限を外す</b>\n不要になった\n外部の人の権限を削除"],
      ].map(([id, x, label]) => ({ id, x, y: 120, w: 270, h: 210, label, fill: id === "s2" ? C.orangeLight : C.greenLight, stroke: id === "s2" ? C.orange : C.green })),
      { id: "warn", x: 40, y: 390, w: 1200, h: 120, label: "<b>⚠ 手順 2 のプロバイダー選択は、やり直せない</b>\n一度選ぶと、別のプロバイダーへの変更も、Messaging API との連携解除もできない", fill: C.orangeLight, stroke: C.orange, fontSize: 20 },
      { id: "tip1", x: 40, y: 550, w: 585, h: 130, label: "<b>制作会社に頼まれても</b>\n「御社のプロバイダーで有効化します」は断り、\n自社のプロバイダーを使ってもらう", fill: C.white, stroke: C.slateLine },
      { id: "tip2", x: 655, y: 550, w: 585, h: 130, label: "<b>既存のプロバイダーを選ぶには</b>\n操作する人に、そのプロバイダーの\nAdmin 権限が必要", fill: C.white, stroke: C.slateLine },
    ],
    edges: [
      { from: "s1", to: "s2", color: C.green, width: 3 },
      { from: "s2", to: "s3", color: C.green, width: 3 },
      { from: "s3", to: "s4", color: C.green, width: 3 },
    ],
  },
};

fs.mkdirSync(OUT, { recursive: true });
for (const [key, d] of Object.entries(diagrams)) {
  fs.writeFileSync(path.join(OUT, `${key}.drawio`), toDrawio(key, d));
  fs.writeFileSync(path.join(OUT, `${key}.svg`), toSvg(d));
  console.log("wrote", key);
}
