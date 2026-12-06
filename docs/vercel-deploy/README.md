# Vercel CLI デプロイ教材

Node.js（Express）Webアプリを Vercel CLI で無料ドメイン（`*.vercel.app`）付きで公開する教材一式です。

- 公開中の手順書: https://vercel-cli-deploy-guide.vercel.app （パワポもここからダウンロード可）
- 実機検証: Ubuntu 24.04.5 / Node.js v26.14.0 / Vercel CLI 68.6.0（サンプル公開先 https://myapp-tawny-iota.vercel.app）

| ファイル | 内容 |
|---|---|
| `index.html` | 手順書（Ubuntu向け・各コマンドにコピーボタン付き） |
| `vercel-cli-deploy.pptx` | 学生向けスライド（18枚・1スライド1メッセージ・発表者ノート付き・実機キャプチャ入り） |
| `materials/liff-setup.pptx` | 関連教材「LIFF の設定方法」（18枚）。サイトでは「LIFFの設定方法.pptx」としてダウンロードされる。`liff-setup-cover.jpg` は表紙のサムネイル |
| `captures/` | 実機での実行画面（`logs/*.txt` が元ログの抜粋、`term-*.png` / `browser-*.png` が画像） |
| `vercel.json` / `.vercelignore` | 手順書サイトの公開設定（pptx・drawio をダウンロードさせる） |
| `diagrams/*.drawio` | 図の編集元（draw.io / diagrams.net で開く） |
| `diagrams/*.png` / `*.svg` | 図の画像（HTML・スライドで使用） |
| `tools/` | 図・スライドの生成スクリプト |

## 図・スライドの再生成

```bash
cd docs/vercel-deploy/tools
node build-diagrams.js            # .drawio と .svg を生成
node build-captures.js            # captures/logs から実行画面の画像を生成（要 playwright）
node render-png.js                # PNG 化（要 playwright）
node build-slides.js              # pptx 生成（要 pptxgenjs, react-icons, react, react-dom, sharp）
```

`diagrams/*.drawio` を draw.io で直接編集した場合は、draw.io の「ファイル → エクスポート → PNG」で同名の PNG を上書きしてください。

## 手順書サイトの更新

```bash
cd docs/vercel-deploy
vercel deploy --prod --yes --project vercel-cli-deploy-guide
```
