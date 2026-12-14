// diagrams/*.svg を Playwright (Chromium) で PNG に変換する。
// 使い方: node render-png.js [SVG のあるフォルダ（省略時は ../diagrams）]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const dir = path.resolve(process.argv[2] || path.join(__dirname, "..", "diagrams"));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".svg"))) {
    await page.goto("file://" + path.join(dir, f));
    await page.screenshot({ path: path.join(dir, f.replace(/\.svg$/, ".png")) });
    console.log("rendered", f);
  }
  await browser.close();
})();
