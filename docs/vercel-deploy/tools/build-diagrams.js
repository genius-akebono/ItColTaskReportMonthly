// 図の定義 (1か所) から draw.io ファイル (.drawio) と SVG を同時に生成する。
// 使い方: node build-diagrams.js  → ../diagrams/*.drawio, *.svg
// PNG 化は render-png.js (Playwright) で行う。
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "diagrams");
const W = 1280, H = 720;

// ---- カラーパレット ----
const P = {
  ink: "#0F172A", slate: "#F1F5F9", slateLine: "#94A3B8", white: "#FFFFFF",
  teal: "#0D9488", tealLight: "#CCFBF1", orange: "#EA580C", orangeLight: "#FFEDD5",
  purple: "#7C3AED", purpleLight: "#EDE9FE", black: "#000000", red: "#DC2626",
  amberLight: "#FEF3C7", amber: "#D97706", greenLight: "#DCFCE7", green: "#16A34A",
};
const MONO = "Courier New";
const SANS = "Helvetica";

// ---- 図の定義 ----
const title = (text) => ({ id: "title", kind: "text", x: 40, y: 18, w: 1200, h: 56, label: text, fontSize: 30, bold: true, fontColor: P.ink });

const diagrams = {
  "01-architecture": {
    name: "構成図",
    nodes: [
      title("Vercel CLI でデプロイするときの構成"),
      { id: "pc", kind: "group", x: 40, y: 96, w: 340, h: 560, label: "あなたのPC（Ubuntu）", fill: P.slate, stroke: P.slateLine },
      { id: "code", x: 70, y: 160, w: 280, h: 96, label: "ソースコード\n<span style=\"font-family:Courier New\">index.js / package.json</span>", fill: P.white, stroke: P.teal },
      { id: "node", x: 70, y: 290, w: 280, h: 76, label: "Node.js + npm", fill: P.white, stroke: P.teal },
      { id: "cli", x: 70, y: 400, w: 280, h: 110, label: "<b>Vercel CLI</b>\n<span style=\"font-family:Courier New\">$ vercel --prod</span>", fill: P.ink, stroke: P.ink, fontColor: P.white },
      { id: "pcnote", kind: "text", x: 60, y: 540, w: 300, h: 90, label: "ターミナルで<br>コマンドを打つだけ", fontSize: 18, fontColor: P.ink },

      { id: "vc", kind: "group", x: 470, y: 96, w: 420, h: 560, label: "Vercel（クラウド）", fill: "#18181B", stroke: P.black, fontColor: P.white },
      { id: "build", x: 510, y: 160, w: 340, h: 84, label: "① ビルド\n<span style=\"font-family:Courier New\">npm install</span>", fill: P.white, stroke: P.white },
      { id: "func", x: 510, y: 280, w: 340, h: 84, label: "② Function（サーバー処理）\nExpress アプリが動く", fill: P.white, stroke: P.white },
      { id: "cdn", x: 510, y: 400, w: 340, h: 76, label: "③ CDN（世界中に配信）", fill: P.white, stroke: P.white },
      { id: "domain", x: 510, y: 512, w: 340, h: 108, label: "<b>④ 無料ドメイン + HTTPS</b>\n<span style=\"font-family:Courier New\">myapp.vercel.app</span>", fill: P.orangeLight, stroke: P.orange, fontColor: P.ink },

      { id: "user", kind: "actor", x: 1077, y: 140, w: 56, h: 96, label: "世界中の利用者", stroke: P.ink },
      { id: "browser", x: 975, y: 330, w: 260, h: 110, label: "利用者のブラウザ\n（スマホ・PC）", fill: P.white, stroke: P.ink },
    ],
    edges: [
      { from: "code", to: "node", color: P.teal },
      { from: "node", to: "cli", color: P.teal },
      { from: "cli", to: "build", label: "コードを\nアップロード", color: P.orange, width: 4, points: [[420, 455], [420, 202]] },
      { from: "build", to: "func", color: P.white },
      { from: "func", to: "cdn", color: P.white },
      { from: "cdn", to: "domain", color: P.white },
            { from: "browser", to: "domain", label: "https:// で\nアクセス", color: P.ink, dashed: true, points: [[1105, 566]] },
    ],
  },

  "02-cli-merit": {
    name: "GUIとCLI",
    nodes: [
      title("GUI（画面操作）と CLI（コマンド）のちがい"),
      { id: "gui", x: 40, y: 120, w: 200, h: 140, label: "<b>GUI</b>\n画面をクリック", fill: P.slate, stroke: P.slateLine, fontSize: 20 },
      { id: "g1", x: 290, y: 135, w: 200, h: 110, label: "管理画面を\n開く", fill: P.white, stroke: P.slateLine },
      { id: "g2", x: 530, y: 135, w: 200, h: 110, label: "ボタンを\nクリック", fill: P.white, stroke: P.slateLine },
      { id: "g3", x: 770, y: 135, w: 200, h: 110, label: "設定を\n入力", fill: P.white, stroke: P.slateLine },
      { id: "g4", x: 1010, y: 135, w: 230, h: 110, label: "ファイルを\nアップロード", fill: P.white, stroke: P.slateLine },
      { id: "gnote", kind: "text", x: 290, y: 262, w: 950, h: 60, label: "✗ 手順が多い　✗ 毎回くり返す　✗ 人によって手順がブレる", fontColor: P.red, fontSize: 20, align: "left" },

      { id: "cli", x: 40, y: 400, w: 200, h: 140, label: "<b>CLI</b>\nコマンド1行", fill: P.ink, stroke: P.ink, fontColor: P.white, fontSize: 20 },
      { id: "cmd", x: 290, y: 415, w: 430, h: 110, label: "<span style=\"font-family:Courier New\"><b>$ vercel --prod</b></span>", fill: P.ink, stroke: P.ink, fontColor: P.white, fontSize: 26 },
      { id: "done", x: 790, y: 415, w: 450, h: 110, label: "<b>公開完了！</b>\n<span style=\"font-family:Courier New\">https://myapp.vercel.app</span>", fill: P.orangeLight, stroke: P.orange },
      { id: "cnote", kind: "text", x: 290, y: 542, w: 950, h: 60, label: "✓ 1行で完了　✓ 記録・共有できる　✓ スクリプトや AI で自動化できる", fontColor: P.teal, fontSize: 20, align: "left" },
    ],
    edges: [
      { from: "g1", to: "g2", color: P.slateLine },
      { from: "g2", to: "g3", color: P.slateLine },
      { from: "g3", to: "g4", color: P.slateLine },
      { from: "cmd", to: "done", color: P.orange, width: 4 },
    ],
  },

  "03-deploy-flow": {
    name: "デプロイの流れ",
    nodes: [
      title("デプロイの流れ：6ステップ"),
      ...[
        ["s1", 60, 120, "1. Node.js を準備", "nvm install --lts"],
        ["s2", 470, 120, "2. Vercel CLI を入れる", "npm i -g vercel"],
        ["s3", 880, 120, "3. ログイン", "vercel login"],
        ["s4", 60, 430, "4. アプリを作る", "npm i express"],
        ["s5", 470, 430, "5. プレビュー公開", "vercel"],
        ["s6", 880, 430, "6. 本番公開 → URL発行", "vercel --prod"],
      ].map(([id, x, y, head, cmd]) => ({
        id, x, y, w: 340, h: 170,
        label: `<b>${head}</b>\n<span style="font-family:Courier New">$ ${cmd}</span>`,
        fill: id === "s6" ? P.orangeLight : P.white,
        stroke: id === "s6" ? P.orange : P.teal, fontSize: 20,
      })),
      { id: "res", kind: "text", x: 880, y: 615, w: 340, h: 40, label: "→ https://myapp.vercel.app", fontColor: P.orange, fontSize: 18, bold: true, mono: true },
    ],
    edges: [
      { from: "s1", to: "s2", color: P.teal, width: 3 },
      { from: "s2", to: "s3", color: P.teal, width: 3 },
      { from: "s3", to: "s4", color: P.teal, width: 3, points: [[1050, 360], [230, 360]] },
      { from: "s4", to: "s5", color: P.teal, width: 3 },
      { from: "s5", to: "s6", color: P.orange, width: 3 },
    ],
  },

  "04-ai-cli": {
    name: "AIがCLIを操作",
    nodes: [
      title("AI が CLI を通して操作するしくみ"),
      { id: "student", kind: "actor", x: 70, y: 230, w: 60, h: 110, label: "学生（あなた）", stroke: P.ink },
      { id: "ai", x: 300, y: 220, w: 240, h: 140, label: "<b>AI エージェント</b>\n（Claude Code など）", fill: P.purple, stroke: P.purple, fontColor: P.white, fontSize: 20 },
      { id: "term", x: 720, y: 220, w: 240, h: 140, label: "<b>ターミナル（Ubuntu）</b>\n<span style=\"font-family:Courier New\">$ vercel --prod</span>", fill: P.ink, stroke: P.ink, fontColor: P.white },
      { id: "vercel", x: 1100, y: 220, w: 140, h: 140, label: "<b>Vercel</b>\nクラウド", fill: P.black, stroke: P.black, fontColor: P.white, fontSize: 20 },
      { id: "check", x: 60, y: 500, w: 400, h: 110, label: "<b>人が確認・承認</b>\n本番公開・削除・課金の前に", fill: P.greenLight, stroke: P.green },
      { id: "fix", x: 600, y: 500, w: 420, h: 110, label: "<b>エラーが出たら</b>\nAI がログを読む → 直す → 再実行", fill: P.amberLight, stroke: P.amber },
    ],
    edges: [
      { from: "student", to: "ai", label: "① 日本語で依頼", color: P.ink, exit: [1, 0.3], entry: [0, 0.3] },
      { from: "ai", to: "term", label: "② コマンド実行", color: P.purple, exit: [1, 0.3], entry: [0, 0.3] },
      { from: "term", to: "vercel", label: "③ API", color: P.ink, exit: [1, 0.3], entry: [0, 0.3] },
      { from: "vercel", to: "term", label: "④ 結果・URL", color: P.orange, exit: [0, 0.75], entry: [1, 0.75] },
      { from: "term", to: "ai", label: "⑤ 出力を読む", color: P.orange, exit: [0, 0.75], entry: [1, 0.75] },
      { from: "ai", to: "student", label: "⑥ 報告", color: P.orange, exit: [0, 0.75], entry: [1, 0.75] },
      { from: "ai", to: "check", label: "重要な操作の前", color: P.green, dashed: true, exit: [0.25, 1], entry: [0.7, 0] },
      { from: "term", to: "fix", label: "失敗", color: P.amber, dashed: true, exit: [0.5, 1], entry: [0.75, 0] },
      { from: "fix", to: "ai", label: "修正", color: P.amber, dashed: true, exit: [0.2, 0], entry: [0.75, 1] },
    ],
  },
};

// ---- 共通ユーティリティ ----
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const html = (label, xml) => label.replace(/\n/g, xml ? "<br/>" : "<br>").replace(/<br>/g, xml ? "<br/>" : "<br>");

function defaults(n) {
  return {
    kind: "box", fill: P.white, stroke: P.ink, fontColor: P.ink, fontSize: 18, bold: false, align: "center", ...n,
  };
}

// ---- draw.io (mxGraph XML) 出力 ----
function toDrawio(key, d) {
  const cells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>'];
  for (const raw of d.nodes) {
    const n = defaults(raw);
    const font = `fontColor=${n.fontColor};fontSize=${n.fontSize};fontFamily=${n.mono ? MONO : SANS};fontStyle=${n.bold ? 1 : 0};`;
    let style;
    if (n.kind === "text") style = `text;html=1;whiteSpace=wrap;align=${n.align};verticalAlign=middle;strokeColor=none;fillColor=none;${font}`;
    else if (n.kind === "group") style = `rounded=1;arcSize=4;whiteSpace=wrap;html=1;verticalAlign=top;spacingTop=10;fillColor=${n.fill};strokeColor=${n.stroke};strokeWidth=2;${font}fontStyle=1;fontSize=20;`;
    else if (n.kind === "actor") style = `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#FFFFFF;strokeColor=${n.stroke};strokeWidth=3;${font}`;
    else style = `rounded=1;arcSize=12;whiteSpace=wrap;html=1;fillColor=${n.fill};strokeColor=${n.stroke};strokeWidth=2;${font}`;
    cells.push(`<mxCell id="${n.id}" value="${esc(html(n.label))}" style="${style}" vertex="1" parent="1"><mxGeometry x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" as="geometry"/></mxCell>`);
  }
  d.edges.forEach((e, i) => {
    let style = `edgeStyle=none;html=1;endArrow=block;endFill=1;rounded=0;strokeColor=${e.color};strokeWidth=${e.width || 2};fontSize=16;fontColor=${P.ink};labelBackgroundColor=#FFFFFF;`;
    if (e.dashed) style += "dashed=1;";
    if (e.exit) style += `exitX=${e.exit[0]};exitY=${e.exit[1]};exitDx=0;exitDy=0;`;
    if (e.entry) style += `entryX=${e.entry[0]};entryY=${e.entry[1]};entryDx=0;entryDy=0;`;
    const pts = e.points ? `<Array as="points">${e.points.map(([x, y]) => `<mxPoint x="${x}" y="${y}"/>`).join("")}</Array>` : "";
    cells.push(`<mxCell id="e${i}" value="${esc(html(e.label || ""))}" style="${style}" edge="1" parent="1" source="${e.from}" target="${e.to}"><mxGeometry relative="1" as="geometry">${pts}</mxGeometry></mxCell>`);
  });
  return `<mxfile host="build-diagrams.js" type="device">
  <diagram id="${key}" name="${esc(d.name)}">
    <mxGraphModel dx="${W}" dy="${H}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${W}" pageHeight="${H}" background="#FFFFFF" math="0" shadow="0">
      <root>
        ${cells.join("\n        ")}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;
}

// ---- SVG 出力 (draw.io と同じ幾何で描画) ----
function clip(n, from, toward) {
  // from(中心) から toward 方向へ伸ばしたときの図形外周との交点
  const dx = toward[0] - from[0], dy = toward[1] - from[1];
  if (!dx && !dy) return from;
  const hw = n.w / 2, hh = n.h / 2;
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  return [from[0] + dx * t, from[1] + dy * t];
}
const center = (n) => [n.x + n.w / 2, n.y + n.h / 2];
const anchor = (n, f) => [n.x + f[0] * n.w, n.y + f[1] * n.h];

function edgePath(e, byId) {
  const s = byId[e.from], t = byId[e.to];
  const mids = e.points || [];
  const firstToward = mids[0] || (e.entry ? anchor(t, e.entry) : center(t));
  const lastFrom = mids[mids.length - 1] || (e.exit ? anchor(s, e.exit) : center(s));
  const a = e.exit ? anchor(s, e.exit) : clip(s, center(s), firstToward);
  const b = e.entry ? anchor(t, e.entry) : clip(t, center(t), lastFrom);
  return [a, ...mids, b];
}
function midpoint(pts) {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let half = segs.reduce((a, b) => a + b, 0) / 2;
  for (let i = 0; i < segs.length; i++) {
    if (half <= segs[i]) {
      const r = half / segs[i];
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
    }
    half -= segs[i];
  }
  return pts[0];
}

function fo(x, y, w, h, inner, css) {
  return `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:4px 8px;font-family:'IPAPGothic','Noto Sans CJK JP',Helvetica,sans-serif;line-height:1.3;${css}">${inner}</div></foreignObject>`;
}

function toSvg(d) {
  const byId = {};
  const out = [];
  for (const raw of d.nodes) {
    const n = defaults(raw);
    byId[n.id] = n;
    const fontCss = `color:${n.fontColor};font-size:${n.fontSize}px;font-weight:${n.bold ? 700 : 400};${n.mono ? "font-family:'Courier New',monospace;" : ""}`;
    const label = `<div style="text-align:${n.align};width:100%">${html(n.label, true)}</div>`;
    if (n.kind === "text") {
      out.push(fo(n.x, n.y, n.w, n.h, label, fontCss));
    } else if (n.kind === "group") {
      out.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12" fill="${n.fill}" stroke="${n.stroke}" stroke-width="2"/>`);
      out.push(fo(n.x, n.y + 6, n.w, 44, label, `color:${n.fontColor};font-size:20px;font-weight:700;`));
    } else if (n.kind === "actor") {
      const cx = n.x + n.w / 2, hr = n.h / 8;
      out.push(`<g fill="none" stroke="${n.stroke}" stroke-width="3" stroke-linecap="round"><circle cx="${cx}" cy="${n.y + hr}" r="${hr}" fill="#FFFFFF"/><line x1="${cx}" y1="${n.y + 2 * hr}" x2="${cx}" y2="${n.y + n.h * 0.67}"/><line x1="${n.x}" y1="${n.y + n.h * 0.4}" x2="${n.x + n.w}" y2="${n.y + n.h * 0.4}"/><line x1="${cx}" y1="${n.y + n.h * 0.67}" x2="${n.x}" y2="${n.y + n.h}"/><line x1="${cx}" y1="${n.y + n.h * 0.67}" x2="${n.x + n.w}" y2="${n.y + n.h}"/></g>`);
      out.push(fo(cx - 110, n.y + n.h + 2, 220, 40, label, fontCss));
    } else {
      const r = Math.min(n.w, n.h) * 0.12;
      out.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${r}" fill="${n.fill}" stroke="${n.stroke}" stroke-width="2"/>`);
      out.push(fo(n.x, n.y, n.w, n.h, label, fontCss));
    }
  }
  const labels = [];
  d.edges.forEach((e, i) => {
    const pts = edgePath(e, byId);
    const w = e.width || 2;
    out.push(`<marker id="m${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${w > 2 ? 4 : 6}" markerHeight="${w > 2 ? 4 : 6}" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${e.color}"/></marker>`);
    out.push(`<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${e.color}" stroke-width="${w}" ${e.dashed ? 'stroke-dasharray="8 6"' : ""} marker-end="url(#m${i})"/>`);
    if (e.label) {
      const [mx, my] = midpoint(pts);
      labels.push(fo(mx - 110, my - 30, 220, 60, `<span style="background:#FFFFFF;padding:1px 4px;text-align:center">${html(e.label, true)}</span>`, `color:${P.ink};font-size:16px;`));
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#FFFFFF"/>${out.join("")}${labels.join("")}</svg>`;
}

module.exports = { toDrawio, toSvg, P, MONO };
if (require.main === module) {
fs.mkdirSync(OUT, { recursive: true });
for (const [key, d] of Object.entries(diagrams)) {
  fs.writeFileSync(path.join(OUT, `${key}.drawio`), toDrawio(key, d));
  fs.writeFileSync(path.join(OUT, `${key}.svg`), toSvg(d));
  console.log("wrote", key);
}
}
