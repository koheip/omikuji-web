# デジタルおみくじ (Digital Omikuji)

HTML / CSS / JavaScript のみで作成した、今日の運勢を占うインタラクティブなおみくじWebページです。

## ファイル構成

```
omikuji-web/
├── index.html   … ページ構造
├── style.css    … 和風デザイン・アニメーション・ダークモード
├── script.js    … 抽選ロジック・紙吹雪演出・履歴保存
└── README.md    … このファイル
```

## 主な機能

- おみくじ箱をクリックすると、箱が揺れて蓋が開き、7段階（大吉〜大凶）の中から
  重み付き抽選で結果が表示される
- 金運・恋愛運・学業仕事運・健康運の個別アドバイスと一言アドバイスを表示
- 大吉・中吉のときは Canvas を使った紙吹雪アニメーションが舞う
- 結果は `localStorage` に保存され、下部に引いた履歴が一覧表示される（最大20件）
- ダーク／ライトモードをワンクリックで切り替え可能（設定も保存される）
- 「結果をコピー」ボタンでSNSなどに貼り付けやすいテキストをクリップボードにコピー
- スマホ・PCどちらでも見やすいレスポンシブデザイン
- `prefers-reduced-motion` に対応し、アニメーションを抑えたい人にも配慮

## ローカルで確認する方法

このフォルダで以下を実行し、ブラウザで `http://localhost:8000` を開くだけで動作します（外部ライブラリ不要）。

```bash
python3 -m http.server 8000
```

もしくは `index.html` をブラウザにドラッグ＆ドロップするだけでも動作します。

## GitHub Pages で公開する手順

1. GitHub で新しいリポジトリを作成する（例: `omikuji-web`）
2. このフォルダの3ファイル（`index.html` / `style.css` / `script.js`）をリポジトリにアップロード、またはコミット＆プッシュする

   ```bash
   git init
   git add index.html style.css script.js README.md
   git commit -m "デジタルおみくじWebページを作成"
   git branch -M main
   git remote add origin https://github.com/【あなたのユーザー名】/omikuji-web.git
   git push -u origin main
   ```

3. GitHubのリポジトリページで **Settings → Pages** を開く
4. 「Source」を `Deploy from a branch` にし、Branch を `main` / `/(root)` に設定して **Save**
5. 数分待つと、`https://【あなたのユーザー名】.github.io/omikuji-web/` でページが公開される
6. 公開されたURLと、リポジトリのURL（`https://github.com/【あなたのユーザー名】/omikuji-web`）を課題のテンプレートに記入する

## カスタマイズのヒント

- `script.js` の `FORTUNES` 配列を編集すると、結果の文言や出やすさ（`weight`）を自由に変更できます
- `style.css` の `:root` にあるCSS変数を変えると、配色を丸ごと変更できます
