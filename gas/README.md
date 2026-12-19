# デプロイ手順（Render / Vercel / GAS版）

## 1. Render でデプロイ
1. このリポジトリを GitHub にプッシュします。
2. Render で **New + → Blueprint** を選び、このリポジトリを選択します（`render.yaml` が自動で読み込まれます）。
   - Build Command: `npm install && npm run build`
   - Start Command: `NODE_ENV=production npm start`
   - Health Check Path: `/api/health`
3. デプロイ完了後、発行された URL にアクセスすれば全機能（海斗tube・kaito-nico・IPTV）がそのまま動作します。

## 2. Vercel でデプロイ
1. GitHub にプッシュしたリポジトリを Vercel にインポートします（`vercel.json` と `api/index.ts` が自動で認識されます）。
2. **Deploy** を押すだけでフロントエンドと `/api/*` サーバーレス関数がデプロイされます。

## 3. Google Apps Script（GAS版）でデプロイ
GAS版は Web版と同一のソースから `gas/index.html` を単一ファイル生成しているため、**表記・UI・機能・デザインは完全に同一**です。

1. 必要に応じて再ビルドします：
   ```bash
   npm run build:gas
   ```
   これで `gas/index.html` が最新状態で出力されます。
2. [Google Apps Script](https://script.google.com/) で新しいプロジェクトを作成します。
3. 左側ファイル一覧に以下を作成・貼り付けます：
   - `Code.gs` ← このフォルダの `gas/Code.gs` の内容
   - `index.html`（＋ボタン → HTML）← このフォルダの `gas/index.html` の内容
   - プロジェクト設定 →「`appsscript.json` マニフェスト ファイルをエディタで表示する」を有効化し、`gas/appsscript.json` の内容に置き換えます。
4. 右上の **デプロイ → 新しいデプロイ → ウェブアプリ** を選択：
   - 次のユーザーとして実行：**自分**
   - アクセスできるユーザー：**全員**
5. 初回承認を完了すると、公開 URL が発行されます。

### GAS版の制約について
Google Apps Script の `UrlFetchApp` 仕様（通信量・実行時間・1日あたりのクォータ上限）により、大容量の連続動画セグメント中継や一部のサーバー専用処理（ニコニコ動画の長時間ストリーミング中継等）は途中で制限されるか非対応（501）になる場合があります。通常の検索・チャンネル取得・サムネイルBase64表示・直接再生ストリームは問題なく動作します。
