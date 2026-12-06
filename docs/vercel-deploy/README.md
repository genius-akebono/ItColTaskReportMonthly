# Vercel CLI デプロイ教材

Node.js（Express）Webアプリを Vercel CLI で無料ドメイン（`*.vercel.app`）付きで公開する教材一式です。

| ファイル | 内容 |
|---|---|
| `index.html` | 手順書（Ubuntu向け・各コマンドにコピーボタン付き） |
| `vercel-cli-deploy.pptx` | 学生向けスライド（13枚・1スライド1メッセージ・発表者ノート付き） |
| `diagrams/*.drawio` | 図の編集元（draw.io / diagrams.net で開く） |
| `diagrams/*.png` / `*.svg` | 図の画像（HTML・スライドで使用） |
| `tools/` | 図・スライドの生成スクリプト |

## 図・スライドの再生成

```bash
cd docs/vercel-deploy/tools
node build-diagrams.js            # .drawio と .svg を生成
node render-png.js                # PNG 化（要 playwright）
node build-slides.js              # pptx 生成（要 pptxgenjs, react-icons, react, react-dom, sharp）
```

`diagrams/*.drawio` を draw.io で直接編集した場合は、draw.io の「ファイル → エクスポート → PNG」で同名の PNG を上書きしてください。
