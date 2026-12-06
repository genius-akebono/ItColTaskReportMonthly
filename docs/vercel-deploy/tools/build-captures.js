// captures/logs/*.txt（実機で実行したコマンドと出力の抜粋）から
// Ubuntu ターミナル風の画像 captures/term-*.png を作る。
// 行頭が "$ " の行はコマンド、それ以外は出力として描画する。
// 使い方: node build-captures.js   （要 playwright）
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = path.join(__dirname, "..", "captures");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function page(name, text) {
  const lines = text.replace(/\n+$/, "").split("\n").map((l) => {
    if (l.startsWith("$ ")) return `<div><span class="u">akimoto@ubuntu</span>:<span class="d">~/myapp</span>$ <span class="c">${esc(l.slice(2))}</span></div>`;
    let cls = "o";
    if (/^(✓|●|√)|Logged in|Ready|Installed/.test(l.trim())) cls = "ok";
    else if (/^\?|^!|❯/.test(l.trim())) cls = "q";
    else if (/^▲|Aliased|https:\/\/myapp-tawny/.test(l)) cls = "url";
    else if (/^…|（/.test(l.trim())) cls = "note";
    return `<div class="${cls}">${esc(l) || "&nbsp;"}</div>`;
  });
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;background:#E5E7EB;padding:24px;width:900px}
  .win{border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.25)}
  .bar{background:#2B2B2B;color:#ddd;font:600 14px 'IPAPGothic',sans-serif;height:36px;display:flex;align-items:center;justify-content:center;position:relative}
  .dots{position:absolute;right:12px;display:flex;gap:8px}.dots i{width:14px;height:14px;border-radius:50%;background:#555;display:block}.dots i:last-child{background:#E95420}
  .body{background:#300A24;color:#EEEEEC;padding:18px 22px;font:17px/1.55 'DejaVu Sans Mono','IPAGothic',monospace;white-space:pre-wrap;word-break:break-all;min-height:200px;font-size:18px}
  .u{color:#8AE234;font-weight:700}.d{color:#729FCF;font-weight:700}.c{color:#fff}
  .ok{color:#8AE234}.q{color:#FCE94F}.url{color:#34E2E2}.note{color:#AD7FA8}.o{color:#EEEEEC}
  </style></head><body><div class="win"><div class="bar">akimoto@ubuntu: ~/myapp — ${esc(name)}<div class="dots"><i></i><i></i><i></i></div></div><div class="body">${lines.join("")}</div></div></body></html>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 400 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(path.join(DIR, "logs")).filter((f) => f.endsWith(".txt")).sort()) {
    const name = f.replace(/\.txt$/, "");
    await p.setContent(page(name, fs.readFileSync(path.join(DIR, "logs", f), "utf8")));
    const el = await p.$(".win");
    await el.screenshot({ path: path.join(DIR, `term-${name}.png`) });
    console.log("captured", name);
  }
  // ブラウザ画面にアドレスバー付きの枠を付ける（web-*.png → browser-*.png）
  const urls = {
    signup: "https://vercel.com/signup",
    device: "https://vercel.com/oauth/device?user_code=QXDV-SRCH",
    app: "https://myapp-tawny-iota.vercel.app",
    api: "https://myapp-tawny-iota.vercel.app/api/hello",
  };
  for (const [k, url] of Object.entries(urls)) {
    const src = path.join(DIR, `web-${k}.png`);
    if (!fs.existsSync(src)) continue;
    const img = "data:image/png;base64," + fs.readFileSync(src).toString("base64");
    const h = k === "app" || k === "api" ? 300 : 720; // 余白の多いページは上部だけ
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      body{margin:0;background:#E5E7EB;padding:24px;width:1232px}
      .win{border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.25);background:#fff}
      .bar{background:#F1F3F4;height:52px;display:flex;align-items:center;gap:12px;padding:0 16px;border-bottom:1px solid #DADCE0}
      .dots{display:flex;gap:8px}.dots i{width:12px;height:12px;border-radius:50%;display:block}
      .url{flex:1;background:#fff;border-radius:18px;height:34px;display:flex;align-items:center;padding:0 16px;font:15px 'DejaVu Sans',sans-serif;color:#202124}
      .lock{color:#188038;margin-right:8px}
      .shot{height:${h * 1232 / 1280}px;background:url(${img}) top left/100% auto no-repeat}
    </style></head><body><div class="win"><div class="bar"><div class="dots"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i></div><div class="url"><span class="lock">🔒</span>${esc(url)}</div></div><div class="shot"></div></div></body></html>`);
    await (await p.$(".win")).screenshot({ path: path.join(DIR, `browser-${k}.png`) });
    console.log("framed", k);
  }
  await b.close();
})();
